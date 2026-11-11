/** Bag persistence contains only UUIDs and quantities; authoritative rows resolve separately. */
import type { ShopProduct } from '@/lib/products';
export const MAX_QTY=10;
export type CartItem={productId:string;qty:number};
export type CartLine={product:ShopProduct;qty:number;unitPrice:number;lineTotal:number};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const clampQty=(n:number)=>Math.min(MAX_QTY,Math.max(1,Math.floor(n)));
export function sanitize(raw:unknown):CartItem[]{if(!Array.isArray(raw))return [];const merged=new Map<string,number>();for(const entry of raw){if(!entry||typeof entry!=='object')continue;const {productId,qty}=entry as Record<string,unknown>;if(typeof productId!=='string'||!uuid.test(productId)||typeof qty!=='number'||!Number.isFinite(qty)||qty<1)continue;merged.set(productId,clampQty((merged.get(productId)??0)+qty));}return [...merged].map(([productId,qty])=>({productId,qty}));}
export function addItem(items:CartItem[],productId:string,qty=1){return sanitize([...items,{productId,qty}]);}
export function setQty(items:CartItem[],productId:string,qty:number){if(qty<1)return removeItem(items,productId);return sanitize(items.map(i=>i.productId===productId?{...i,qty}:i));}
export function removeItem(items:CartItem[],productId:string){return items.filter(i=>i.productId!==productId);}
export function toLines(items:CartItem[],products:ShopProduct[]):CartLine[]{return items.flatMap(i=>{const product=products.find(p=>p.id===i.productId);if(!product)return [];return [{product,qty:i.qty,unitPrice:product.price,lineTotal:Math.round(product.price*100)*i.qty/100}];});}
export const countItems=(items:CartItem[])=>items.reduce((n,i)=>n+i.qty,0);
export const subtotal=(items:CartItem[],products:ShopProduct[])=>Math.round(toLines(items,products).reduce((n,l)=>n+l.lineTotal,0)*100)/100;
export function bagIssues(items:CartItem[],products:ShopProduct[]){return items.flatMap(i=>{const p=products.find(p=>p.id===i.productId);if(!p)return [{productId:i.productId,message:'This product is no longer available. Remove it from your bag.'}];if(!p.available||p.publicationStatus!=='Published')return [{productId:i.productId,message:`${p.name} is out of stock.`}];if(p.inventory!==undefined&&i.qty>p.inventory)return [{productId:i.productId,message:`Only ${p.inventory} of ${p.name} are currently available.`}];return [];});}
