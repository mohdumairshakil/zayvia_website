import { createServerFn } from '@tanstack/react-start';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import type { Database } from '@/integrations/supabase/types';
import { categorySlugs, type ShopProduct } from '@/lib/products';

export const publishedProducts=createServerFn({method:'GET'}).handler(async()=>{
 const url=process.env['SUPABASE_URL'];const key=process.env['SUPABASE_PUBLISHABLE_KEY'];const browserUrl=import.meta.env.VITE_SUPABASE_URL;
 if(!url||!key)throw new Error('The collection is temporarily unavailable. Please try again.');
 const client=createClient<Database>(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);if(key.startsWith('sb_')&&h.get('Authorization')===`Bearer ${key}`)h.delete('Authorization');h.set('apikey',key);return fetch(input,{...init,headers:h});}}});
 const rows=[];
 for(let start=0;;start+=200){const {data,error}=await client.from('products').select('id,sku,name,category,price,currency,description,material,stock_quantity,reserved_quantity,stock_status,track_inventory,publication_status,is_featured,compare_at_price,stone_type,plating,color,weight,dimensions,care_instructions,product_images(storage_path,position,is_primary)').eq('publication_status','Published').order('created_at',{ascending:false}).range(start,start+199);if(error)throw new Error('The collection is temporarily unavailable. Please try again.');rows.push(...data);if(data.length<200)break;}
 const paths=[...new Set(rows.flatMap(p=>p.product_images.map(i=>i.storage_path)))];
 const urls=new Map<string,string>();
 if(paths.length){const {data,error}=await client.storage.from('product-images').createSignedUrls(paths,900);if(!error)for(const image of data)if(image.path&&image.signedUrl)urls.set(image.path,browserUrl?image.signedUrl.replace(url,browserUrl):image.signedUrl);}
 return rows.flatMap((p):ShopProduct[]=>{
  if(!(p.category in categorySlugs))return [];
  const category=categorySlugs[p.category as keyof typeof categorySlugs];const availableStock=Math.max(0,p.stock_quantity-p.reserved_quantity);
  return [{id:p.id,sku:p.sku,name:p.name,category,price:p.price,currency:'INR',description:p.description,material:p.material,inventory:p.track_inventory?availableStock:undefined,available:p.track_inventory?availableStock>0:p.stock_status==='In Stock',publicationStatus:p.publication_status,images:[...p.product_images].sort((a,b)=>Number(b.is_primary)-Number(a.is_primary)||a.position-b.position).map(i=>({src:urls.get(i.storage_path)??null,alt:p.name})),specifications:{Material:p.material,'Stone type':p.stone_type,Plating:p.plating,Colour:p.color,Weight:p.weight,Dimensions:p.dimensions,Care:p.care_instructions},compareAtPrice:p.compare_at_price,isFeatured:p.is_featured}];
 });
});
export const publicProduct=createServerFn({method:'GET'}).inputValidator((raw)=>z.object({id:z.string().uuid()}).parse(raw)).handler(async({data})=>{
 // Public detail reads use the same narrow anonymous policies; caller cannot read hidden records.
 const {readPublishedProducts}=await import('@/lib/products.server');
 const products=await readPublishedProducts();return products.find(p=>p.id===data.id)??null;
});
