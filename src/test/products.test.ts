import {describe,it,expect} from 'vitest';
import {validateTrustedProducts,categorySlugs} from '@/lib/products';
import {ring} from './shop-fixtures';
describe('public product and order rules',()=>{
 it('maps all four collection categories',()=>expect(Object.values(categorySlugs)).toEqual(['bracelets','rings','necklaces','demi-parure']));
 it.each(['Draft','Archived'])('cannot order %s products',status=>expect(()=>validateTrustedProducts([{productId:ring.id,qty:1}],[{...ring,publicationStatus:status}])).toThrow());
 it('cannot order zero stock products',()=>expect(()=>validateTrustedProducts([{productId:ring.id,qty:1}],[{...ring,inventory:0,available:false}])).toThrow());
 it('cannot order more than available stock',()=>expect(()=>validateTrustedProducts([{productId:ring.id,qty:6}],[ring])).toThrow('insufficient stock'));
 it('allows configured availability when inventory tracking is disabled',()=>expect(validateTrustedProducts([{productId:ring.id,qty:10}],[{...ring,inventory:undefined}]).subtotal).toBe(30000));
 it('cannot submit duplicate items',()=>expect(()=>validateTrustedProducts([{productId:ring.id,qty:1},{productId:ring.id,qty:1}],[ring])).toThrow());
 it('uses precise INR paise totals',()=>expect(validateTrustedProducts([{productId:ring.id,qty:3}],[{...ring,price:100.25}]).subtotal).toBe(300.75));
});
