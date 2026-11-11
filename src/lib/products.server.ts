import { categorySlugs,validateTrustedProducts,type ShopProduct } from '@/lib/products';
export async function trustedDatabaseCart(items:{productId:string;qty:number}[]){
 const {supabaseAdmin}=await import('@/integrations/supabase/client.server');
 const {data,error}=await supabaseAdmin.from('products').select('id,sku,name,category,price,publication_status,stock_quantity,reserved_quantity,stock_status,track_inventory').in('id',items.map(i=>i.productId));
 if(error)throw new Error('Could not validate your bag. Please try again.');
 const products:ShopProduct[]=data.map(p=>({id:p.id,sku:p.sku,name:p.name,category:categorySlugs[p.category as keyof typeof categorySlugs],price:p.price,currency:'INR',description:'',material:'',inventory:p.track_inventory?Math.max(0,p.stock_quantity-p.reserved_quantity):undefined,available:p.track_inventory?p.stock_quantity>p.reserved_quantity:p.stock_status==='In Stock',publicationStatus:p.publication_status,images:[],specifications:{},compareAtPrice:null,isFeatured:false}));
 return validateTrustedProducts(items,products);
}
