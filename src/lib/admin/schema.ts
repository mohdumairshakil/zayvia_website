import { z } from 'zod';
export const adminCategories = ['Bracelets', 'Rings', 'Necklaces', 'Demi-parure'] as const;
export const publicationStatuses = ['Draft', 'Published', 'Archived'] as const;
export const productSchema = z.object({
  id: z.string().uuid().optional(), sku: z.string().trim().min(1).max(80).regex(/^[A-Za-z0-9_-]+$/, 'Use letters, numbers, hyphens or underscores'),
  name: z.string().trim().min(1).max(200), category: z.enum(adminCategories), price: z.number().finite().min(0).max(9999999999),
  compare_at_price: z.number().finite().min(0).nullable(), description: z.string().max(20000), material: z.string().max(500), stone_type: z.string().max(500),
  plating: z.string().max(500), color: z.string().max(500), weight: z.string().max(500), dimensions: z.string().max(500), care_instructions: z.string().max(5000),
  stock_quantity: z.number().int().min(0), stock_status: z.enum(['In Stock','Out of Stock']), track_inventory: z.boolean(), publication_status: z.enum(publicationStatuses), is_featured: z.boolean(),
});
export type ProductInput = z.infer<typeof productSchema>;
export const signatureSchema = z.object({id: z.string().uuid(), is_featured: z.boolean()});
export const setupSchema = z.object({ email: z.string().email(), password: z.string().min(12).max(128), confirmPassword: z.string() }).refine(v => v.password === v.confirmPassword, { message: 'Passwords must match', path: ['confirmPassword'] });
export function isAuthorizedInitialEmail(email: string, configured: string) { return email === configured; }
export function newSku() { return `ZV-${crypto.randomUUID().slice(0,8).toUpperCase()}`; }
export function inventoryStatus(product: Pick<ProductInput,'track_inventory'|'stock_quantity'|'stock_status'>) { return product.track_inventory ? (product.stock_quantity > 0 ? 'In Stock' : 'Out of Stock') : product.stock_status; }
export const isLowStock = (p: Pick<ProductInput,'track_inventory'|'stock_quantity'>) => p.track_inventory && p.stock_quantity > 0 && p.stock_quantity <= 5;
export const imageMimeTypes = ['image/jpeg','image/png','image/webp'];
export function validateImage(file: { type: string; size: number }) { if (!imageMimeTypes.includes(file.type)) throw new Error('Choose JPG, PNG or WEBP photographs.'); if (file.size > 20 * 1024 * 1024) throw new Error('Photographs must be 20 MB or smaller.'); }
export function cropBounds(width: number,height: number,box: {x:number;y:number;width:number;height:number}) { const x=Math.max(0,Math.min(width-1,Math.round(box.x))); const y=Math.max(0,Math.min(height-1,Math.round(box.y))); return {x,y,width:Math.max(1,Math.min(width-x,Math.round(box.width))),height:Math.max(1,Math.min(height-y,Math.round(box.height)))}; }
export function adminHead(title: string) { const full = `${title} | ZAYVIA Administration`; const description = `Private ZAYVIA ${title.toLowerCase()}.`; return { meta: [{title:full},{name:'description',content:description},{property:'og:title',content:full},{property:'og:description',content:description},{property:'og:type',content:'website'},{name:'twitter:card',content:'summary'},{name:'robots',content:'noindex, nofollow'}] }; }
