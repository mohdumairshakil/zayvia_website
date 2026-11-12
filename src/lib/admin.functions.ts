import { createServerFn, createMiddleware } from '@tanstack/react-start';
import { getRequest } from '@tanstack/react-start/server';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { productSchema, setupSchema, inventoryStatus, isAuthorizedInitialEmail, signatureSchema } from '@/lib/admin/schema';

export const requireAdmin = createMiddleware({ type: 'function' }).middleware([requireSupabaseAuth]).server(async ({context,next}) => {
  const {data,error} = await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
  if(error || !data) throw new Error('Administrator access required.');
  return next();
});
export const adminAccess = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async ({context}) => {
  const {data,error} = await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'});
  if(error) throw new Error('Unable to verify administrator access.');
  return {isAdmin: data === true};
});
export const setupStatus = createServerFn({method:'POST'}).handler(async () => {
  const {supabaseAdmin} = await import('@/integrations/supabase/client.server');
  const {data,error} = await supabaseAdmin.from('admin_setup').select('completed,reserved_user,lock_token,locked_at').eq('id',1).single();
  if(error) throw new Error('Administrator setup is unavailable.');
  return {available: !data.completed && !data.reserved_user, pending: !data.completed && !!data.reserved_user};
});
export const registerInitialAdmin = createServerFn({method:'POST'}).inputValidator((raw) => setupSchema.parse(raw)).handler(async ({data}) => {
  const allowed = process.env['INITIAL_ADMIN_EMAIL'];
  if(!allowed || !isAuthorizedInitialEmail(data.email,allowed)) throw new Error('This email is not authorised for administrator setup.');
  const {supabaseAdmin} = await import('@/integrations/supabase/client.server');
  const token = crypto.randomUUID();
  const {data:claimed,error:claimError} = await supabaseAdmin.rpc('claim_admin_setup',{token});
  if(claimError || !claimed) throw new Error('Setup is closed or already in progress.');
  try {
    const url=process.env['SUPABASE_URL']; const key=process.env['SUPABASE_PUBLISHABLE_KEY'];
    if(!url || !key) throw new Error('Account service is unavailable.');
    const auth = createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(key.startsWith('sb_') && headers.get('Authorization')===`Bearer ${key}`)headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}}});
    const origin = new URL(getRequest().url).origin;
    const {data:signup,error} = await auth.auth.signUp({email:data.email,password:data.password,options:{emailRedirectTo:origin}});
    if(error || !signup.user || signup.user.identities?.length===0) throw new Error('Account could not be created. Check email sign-up is enabled, or use administrator recovery instructions.');
    const {data:reserved,error:reserveError}=await supabaseAdmin.rpc('reserve_admin_setup',{token,target_user:signup.user.id});
    if(reserveError || !reserved) throw new Error('Account created but setup could not be reserved. Use administrator recovery instructions.');
    return {confirmationRequired: !signup.session};
  } finally { await supabaseAdmin.rpc('release_admin_setup',{token}); }
});
export const finalizeInitialAdmin = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).handler(async ({context}) => {
  const {data:identity,error} = await context.supabase.auth.getUser();
  const allowed=process.env['INITIAL_ADMIN_EMAIL'];
  if(error || !identity.user?.email_confirmed_at || !allowed || identity.user.email !== allowed) return {completed:false};
  const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
  const {data,error:finishError}=await supabaseAdmin.rpc('complete_admin_setup',{target_user:context.userId});
  if(finishError) throw new Error('Could not complete administrator setup.');
  return {completed:data===true};
});
export const listAdminProducts = createServerFn({method:'POST'}).middleware([requireAdmin]).handler(async ({context}) => {
  const rows=[];
  for(let offset=0;;offset+=500) {const {data,error}=await context.supabase.from('products').select('*,product_images(*)').order('created_at',{ascending:false}).range(offset,offset+499); if(error)throw new Error('Could not load products.'); rows.push(...data); if(data.length<500)break;}
  return rows;
});
export const getAdminProduct = createServerFn({method:'POST'}).middleware([requireAdmin]).inputValidator((raw)=>z.object({id:z.string().uuid()}).parse(raw)).handler(async ({data,context})=>{
  const {data:product,error}=await context.supabase.from('products').select('*,product_images(*)').eq('id',data.id).single();if(error)throw new Error('Product not found.');return product;
});
export const saveAdminProduct = createServerFn({method:'POST'}).middleware([requireAdmin]).inputValidator((raw)=>productSchema.parse(raw)).handler(async ({data,context})=>{
  const {id,...values}=data;const row={...values,stock_status:inventoryStatus(values)};
  const query=id?context.supabase.from('products').update(row).eq('id',id):context.supabase.from('products').insert(row);
  const {data:saved,error}=await query.select('id').single();if(error)throw new Error(error.code==='23505'?'This SKU already exists.':'Could not save product.');return saved;
});
export const saveGallery = createServerFn({method:'POST'}).middleware([requireAdmin]).inputValidator((raw)=>z.object({id:z.string().uuid(),images:z.array(z.object({path:z.string().min(1).max(500)})).min(1).max(100)}).parse(raw)).handler(async ({data,context})=>{
  const {data:objects,error:readError}=await context.supabase.storage.from('product-images').list();
  if(readError || !objects) throw new Error('Photo storage unavailable.');
  const {error}=await context.supabase.rpc('save_product_gallery',{target_product:data.id,images:data.images});if(error)throw new Error('Could not save photographs.');return {ok:true};
});
export const setProductSignature = createServerFn({method:'POST'}).middleware([requireAdmin]).inputValidator((raw)=>signatureSchema.parse(raw)).handler(async ({data,context})=>{
  const {data:product,error}=await context.supabase.from('products').update({is_featured:data.is_featured}).eq('id',data.id).select('id,is_featured').single();
  if(error) throw new Error('Could not update Signature selection. Please try again.');
  return product;
});
export const deleteAdminProduct=createServerFn({method:'POST'}).middleware([requireAdmin]).inputValidator((raw)=>z.object({id:z.string().uuid()}).parse(raw)).handler(async ({data,context})=>{
  const {data:product,error:productError}=await context.supabase.from('products').select('reserved_quantity').eq('id',data.id).single();if(productError||!product)throw new Error('Product not found.');if(product.reserved_quantity>0)throw new Error('This product has pending payment reservations and cannot be deleted.');
  const {data:images,error}=await context.supabase.from('product_images').select('storage_path').eq('product_id',data.id);if(error)throw new Error('Could not read product photographs.');
  if(images.length){const {error:storageError}=await context.supabase.storage.from('product-images').remove(images.map(i=>i.storage_path));if(storageError)throw new Error('Could not remove photographs; product retained.');}
  const {error:deleteError}=await context.supabase.from('products').delete().eq('id',data.id);if(deleteError)throw new Error('Could not delete product.');return {ok:true};
});
export const duplicateAdminProduct=createServerFn({method:'POST'}).middleware([requireAdmin]).inputValidator((raw)=>z.object({id:z.string().uuid(),sku:z.string().regex(/^[A-Za-z0-9_-]+$/).max(80)}).parse(raw)).handler(async ({data,context})=>{
  const {data:source,error}=await context.supabase.from('products').select('*').eq('id',data.id).single();if(error)throw new Error('Product not found.');
  const {id,created_at,updated_at,main_image_url,...values}=source;
  const {data:copy,error:copyError}=await context.supabase.from('products').insert({...values,sku:data.sku,name:`${source.name} (copy)`,publication_status:'Draft',main_image_url:null}).select('id').single();if(copyError)throw new Error('Could not duplicate product.');return copy;
});
