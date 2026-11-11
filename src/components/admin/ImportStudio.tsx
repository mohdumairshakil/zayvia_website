import { useState } from 'react';
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Button } from '@/components/ui/button';
import { PhotoWorkflow, type WorkingPhoto } from './PhotoWorkflow';
import { productsQuery } from './ProductList';
import { ProductEditor } from './ProductEditor';
import { supabase } from '@/integrations/supabase/client';
import { saveGallery } from '@/lib/admin.functions';
export function ImportStudio(){const {data:products}=useSuspenseQuery(productsQuery());const [photos,setPhotos]=useState<WorkingPhoto[]>([]);const [target,setTarget]=useState('');const [creating,setCreating]=useState(false);const [busy,setBusy]=useState(false);const [message,setMessage]=useState('');const gallery=useServerFn(saveGallery);const navigate=useNavigate();const client=useQueryClient();
 async function assign(){setBusy(true);setMessage('');const uploaded:string[]=[];try{const product=products.find(p=>p.id===target);if(!product)throw new Error('Select a product.');const paths=[...product.product_images].sort((a,b)=>a.position-b.position).map(i=>({path:i.storage_path}));for(const photo of photos){if(!photo.file)continue;const ext=photo.file.type==='image/jpeg'?'jpg':photo.file.type==='image/webp'?'webp':'png';const path=`${product.sku}/${product.id}/${crypto.randomUUID()}.${ext}`;const {error}=await supabase.storage.from('product-images').upload(path,photo.file);if(error)throw new Error('Could not upload photograph.');uploaded.push(path);paths.push({path});}await gallery({data:{id:target,images:paths}});await client.invalidateQueries({queryKey:['shop']});await client.invalidateQueries({queryKey:['admin']});await navigate({to:'/admin/products/$id',params:{id:target}});}catch(e){if(uploaded.length)await supabase.storage.from('product-images').remove(uploaded);setMessage(e instanceof Error?e.message:'Import failed.');}finally{setBusy(false);}}
 if(creating)return <ProductEditor importPhotos={photos}/>;
 return <div><p className="text-xs uppercase text-muted-foreground">Product studio</p><h1 className="mb-8 mt-2 text-4xl text-primary">Bulk import</h1><PhotoWorkflow photos={photos} onChange={setPhotos}/>{photos.length>0&&<div className="mt-8 flex flex-wrap gap-3"><select className="admin-select max-w-full" aria-label="Assign to product" value={target} onChange={e=>setTarget(e.target.value)}><option value="">Choose existing product</option>{products.map(p=><option value={p.id} key={p.id}>{p.sku} · {p.name}</option>)}</select><Button disabled={!target||busy} onClick={assign}>{busy?'Uploading…':'Assign photographs'}</Button><Button variant="outline" onClick={()=>setCreating(true)}>Create product with these photographs</Button></div>}{message&&<p role="alert" className="mt-4 text-destructive">{message}</p>}</div>;
}
