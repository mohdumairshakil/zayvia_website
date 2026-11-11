import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';
import { categorySlugs,validateTrustedProducts,type ShopProduct } from '@/lib/products';
export async function trustedDatabaseCart(items:{productId:string;qty:number}[]){
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data,error}=await supabaseAdmin.from('products').select('id,sku,name,category,price,publication_status,stock_quantity,reserved_quantity,stock_status,track_inventory').in('id',items.map(i=>i.productId));
 if(error)throw new Error('Could not validate your bag. Please try again.');
 const products:ShopProduct[]=data.map(p=>({id:p.id,sku:p.sku,name:p.name,category:categorySlugs[p.category as keyof typeof categorySlugs],price:p.price,currency:'INR',description:'',material:'',inventory:p.track_inventory?Math.max(0,p.stock_quantity-p.reserved_quantity):undefined,available:p.track_inventory?p.stock_quantity>p.reserved_quantity:p.stock_status==='In Stock',publicationStatus:p.publication_status,images:[],specifications:{},compareAtPrice:null,isFeatured:false}));
 return validateTrustedProducts(items,products);
}
export async function readPublishedProducts():Promise<ShopProduct[]> {
 // Shared detail helper; no RPC calls from another RPC handler.
 const url=process.env['SUPABASE_URL'];const key=process.env['SUPABASE_PUBLISHABLE_KEY'];if(!url||!key)throw new Error('Collection unavailable.');
 const client=createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);if(key.startsWith('sb_')&&h.get('Authorization')===`Bearer ${key}`)h.delete('Authorization');h.set('apikey',key);return fetch(input,{...init,headers:h});}}});
 const {data,error}=await client.from('products').select('*,product_images(*)').eq('publication_status','Published');if(error)throw new Error('Collection unavailable.');
 return Promise.all(data.map(async p=>{const images=[...p.product_images].sort((a,b)=>Number(b.is_primary)-Number(a.is_primary)||a.position-b.position);const {data:signed}=await client.storage.from('product-images').createSignedUrls(images.map(i=>i.storage_path),900);return {id:p.id,sku:p.sku,name:p.name,category:categorySlugs[p.category as keyof typeof categorySlugs],price:p.price,currency:'INR' as const,description:p.description,material:p.material,inventory:p.track_inventory?Math.max(0,p.stock_quantity-p.reserved_quantity):undefined,available:p.track_inventory?p.stock_quantity>p.reserved_quantity:p.stock_status==='In Stock',publicationStatus:p.publication_status,images:images.map((i,n)=>({src:signed?.[n]?.signedUrl??null,alt:p.name})),specifications:{Material:p.material,'Stone type':p.stone_type,Plating:p.plating,Colour:p.color,Weight:p.weight,Dimensions:p.dimensions,Care:p.care_instructions},compareAtPrice:p.compare_at_price,isFeatured:p.is_featured};}));
}
