import { createFileRoute } from '@tanstack/react-router';
import { getRouterInstance } from '@tanstack/react-start';
import { categories } from '@/config/content';
import { isSitemapRouteIncluded, sitemapPathForLocation, sitemapStaticPaths, sitemapXML, type SitemapEntry } from '@/lib/sitemap';
import { paginatedSitemapProducts } from '@/lib/sitemap-content';
export const Route=createFileRoute('/sitemap.xml')({staticData:{sitemap:false},server:{handlers:{GET:async()=>{
 try {
 const router=await getRouterInstance();const entries:SitemapEntry[]=sitemapStaticPaths(router).map(path=>({path}));
 const categoryRoute='/collections/$category';
 if(isSitemapRouteIncluded(router.routesById[categoryRoute]))for(const c of categories){const location=router.buildLocation({to:'/collections/$category',params:{category:c.slug},search:()=>({}),hash:''});const path=sitemapPathForLocation(router,location,categoryRoute);if(path)entries.push({path});}
 const productRoute='/products/$id';
 if(isSitemapRouteIncluded(router.routesById[productRoute])){
 const url=process.env['SUPABASE_URL'];const key=process.env['SUPABASE_PUBLISHABLE_KEY'];if(!url||!key)throw new Error('Catalogue unavailable');
 const {createClient}=await import('@supabase/supabase-js');
 const client=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const headers=new Headers(init?.headers);if(key.startsWith('sb_')&&headers.get('Authorization')===`Bearer ${key}`)headers.delete('Authorization');headers.set('apikey',key);return fetch(input,{...init,headers});}}});
 const ids=await paginatedSitemapProducts(async(start,end)=>await client.from('products').select('id').eq('publication_status','Published').in('category',categories.map(c=>c.label)).order('id').range(start,end));
 for(const id of ids){const location=router.buildLocation({to:'/products/$id',params:{id},search:()=>({}),hash:''});const path=sitemapPathForLocation(router,location,productRoute);if(path)entries.push({path});}
 }
 return new Response(sitemapXML('https://zayviajewels.com',entries),{headers:{'Content-Type':'application/xml','Cache-Control':'public, max-age=3600'}});
 }catch{return new Response('Sitemap temporarily unavailable',{status:503,headers:{'Cache-Control':'no-store'}});}
}}}});
