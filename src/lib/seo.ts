import type { ShopProduct } from '@/lib/products';
export const SITE_URL = 'https://zayviajewels.com';
export function pageHead(title: string, description: string, path: string) {
 const url = `${SITE_URL}${path}`;
 return { meta: [{title}, {name:'description',content:description}, {property:'og:title',content:title}, {property:'og:description',content:description}, {property:'og:type',content:'website'}, {property:'og:url',content:url}, {name:'twitter:card',content:'summary_large_image'}], links:[{rel:'canonical',href:url}] };
}
export function productHead(p?: ShopProduct) {
 if (!p) return {meta:[{title:'Piece unavailable | ZAYVIA'},{name:'description',content:'This ZAYVIA piece is unavailable.'},{property:'og:title',content:'Piece unavailable | ZAYVIA'},{property:'og:description',content:'This ZAYVIA piece is unavailable.'},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'},{name:'robots',content:'noindex'}]};
 const material = p.material ? ` · ${p.material}` : '';
 const title = `${p.name}${material} | ZAYVIA India`;
 const description = `${p.name} by ZAYVIA in India.${p.material ? ` Material: ${p.material}.` : ''} ${p.description || 'Discover fine jewellery for your story.'}`.slice(0,160);
 const head = pageHead(title,description,`/products/${p.id}`);
 const image = p.images[0]?.src;
 const images = p.images.flatMap(i=>i.src?.startsWith('https://')?[i.src]:[]);
 return {...head, meta:[...head.meta,...(image?.startsWith('https://')?[{property:'og:image',content:image},{name:'twitter:image',content:image}]:[])],scripts:[{type:'application/ld+json',children:JSON.stringify({'@context':'https://schema.org','@type':'Product',name:p.name,sku:p.sku,description:p.description || description,...(p.material?{material:p.material}:{}),...(images.length?{image:images}:{}),brand:{'@type':'Brand',name:'ZAYVIA'},offers:{'@type':'Offer',url:`${SITE_URL}/products/${p.id}`,price:p.price,priceCurrency:p.currency,availability:`https://schema.org/${p.available?'InStock':'OutOfStock'}`}})}]};
}
