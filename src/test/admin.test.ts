import {describe,it,expect} from 'vitest';
import {adminCategories, setupSchema,isAuthorizedInitialEmail,inventoryStatus,validateImage,cropBounds,productSchema,signatureSchema} from '@/lib/admin/schema';
describe('Private product administration rules',()=>{
 it('Signature updates accept true and false without changing other product fields',()=>{
  for(const is_featured of [true,false]) expect(signatureSchema.parse({id:'11111111-1111-4111-8111-111111111111',is_featured,price:1,publication_status:'Published'})).toEqual({id:'11111111-1111-4111-8111-111111111111',is_featured});
 });
 it('supports only the four requested categories',()=>expect(adminCategories).toEqual(['Bracelets','Rings','Necklaces','Demi-parure']));
 it('allows only the exact configured initial email',()=>{expect(isAuthorizedInitialEmail('owner@example.com','owner@example.com')).toBe(true);expect(isAuthorizedInitialEmail('attacker@example.com','owner@example.com')).toBe(false);expect(isAuthorizedInitialEmail('Owner@example.com','owner@example.com')).toBe(false);});
 it('requires matching administrator passwords',()=>expect(setupSchema.safeParse({email:'owner@example.com',password:'secure-password',confirmPassword:'different-password'}).success).toBe(false));
 it('tracked zero stock is out of stock',()=>expect(inventoryStatus({track_inventory:true,stock_quantity:0,stock_status:'In Stock'})).toBe('Out of Stock'));
 it('tracked positive stock is in stock',()=>expect(inventoryStatus({track_inventory:true,stock_quantity:2,stock_status:'Out of Stock'})).toBe('In Stock'));
 it('accepts JPG PNG WEBP and rejects PDF as a product image',()=>{for(const type of ['image/jpeg','image/png','image/webp'])expect(()=>validateImage({type,size:500})).not.toThrow();expect(()=>validateImage({type:'application/pdf',size:500})).toThrow();});
 it('preserves rectangular crop dimensions within the source',()=>expect(cropBounds(1800,2400,{x:300,y:400,width:900,height:1200})).toEqual({x:300,y:400,width:900,height:1200}));
 it('rejects negative prices and inventory',()=>{expect(productSchema.shape.price.safeParse(-1).success).toBe(false);expect(productSchema.shape.stock_quantity.safeParse(-1).success).toBe(false);});
});
