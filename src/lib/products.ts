import { z } from 'zod';
import type { ImageAsset } from '@/config/assets';
export const categorySlugs = { Bracelets:'bracelets', Rings:'rings', Necklaces:'necklaces', 'Demi-parure':'demi-parure' } as const;
export type ProductCategory = typeof categorySlugs[keyof typeof categorySlugs];
export type ShopProduct = { id:string;sku:string;name:string;category:ProductCategory;price:number;currency:'INR';description:string;material:string;inventory:number|undefined;available:boolean;publicationStatus:string;images:ImageAsset[];specifications:Record<string,string>;compareAtPrice:number|null;isFeatured:boolean };
export function signatureProducts(products: ShopProduct[]) {
 return products.filter(product => product.publicationStatus === 'Published' && product.isFeatured);
}
export const cartRequestSchema=z.array(z.object({productId:z.string().uuid(),qty:z.number().int().min(1).max(10)})).min(1).max(50).superRefine((items,ctx)=>{if(new Set(items.map(i=>i.productId)).size!==items.length)ctx.addIssue({code:'custom',message:'Duplicate bag items.'});});
export function validateTrustedProducts(items:{productId:string;qty:number}[],products:ShopProduct[]){
 if(!items.length)throw new Error('Your bag is empty.');
 cartRequestSchema.parse(items);
 const lines=items.map(item=>{const product=products.find(p=>p.id===item.productId);if(!product||product.publicationStatus!=='Published'||!product.available||product.price<=0)throw new Error('A product in your bag is no longer available.');if(product.inventory!==undefined&&item.qty>product.inventory)throw new Error(`${product.name} has insufficient stock.`);return {product,qty:item.qty,unitPrice:product.price,lineTotal:Math.round(product.price*100)*item.qty/100};});
 return {lines,subtotal:Math.round(lines.reduce((sum,l)=>sum+l.lineTotal,0)*100)/100};
}
