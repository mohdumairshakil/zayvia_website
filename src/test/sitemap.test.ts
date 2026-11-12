import { describe, it, expect } from 'vitest';
import { QueryClient } from '@tanstack/react-query';
import { createRouter } from '@tanstack/react-router';
import { routeTree } from '@/routeTree.gen';
import { sitemapStaticPaths, isSitemapRouteIncluded, sitemapXML } from '@/lib/sitemap';
import { paginatedSitemapProducts } from '@/lib/sitemap-content';
describe('Public sitemap boundaries',()=>{
 it('includes the homepage and excludes private and transactional routes',()=>{const router=createRouter({routeTree,context:{queryClient:new QueryClient()}});expect(sitemapStaticPaths(router)).toEqual(['/']);for(const path of ['/admin','/admin/products','/checkout','/cart','/auth','/reset-password']){const match=router.matchRoutes(path).at(-1);expect(match).toBeDefined();expect(isSitemapRouteIncluded(match ? router.routesById[match.routeId] : undefined)).toBe(false);}});
 it('reads every product batch rather than returning only the first page',async()=>{const ranges:number[][]=[];const ids=await paginatedSitemapProducts(async(start,end)=>{ranges.push([start,end]);return {data:[{id:'a'},{id:'b'},{id:'c'}].slice(start,end+1),error:null};},2);expect(ids).toEqual(['a','b','c']);expect(ranges).toEqual([[0,1],[2,3]]);});
 it('rejects a later source failure rather than returning partial XML',async()=>{await expect(paginatedSitemapProducts(async start=>start===0?{data:[{id:'a'},{id:'b'}],error:null}:{data:null,error:new Error('unavailable')},2)).rejects.toThrow('Sitemap catalogue unavailable');});
 it('uses the real domain and does not invent modification dates',()=>{const xml=sitemapXML('https://zayviajewels.com',[{path:'/collections/bracelets'}]);expect(xml).toContain('<loc>https://zayviajewels.com/collections/bracelets</loc>');expect(xml).not.toContain('<lastmod>');});
});
