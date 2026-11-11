import {describe,it,expect} from 'vitest';
import {addItem,removeItem,sanitize,setQty,subtotal,bagIssues} from '@/lib/cart';
import {ring} from './shop-fixtures';
describe('database bag',()=>{
 it('stores only UUIDs and merges duplicates',()=>expect(addItem(addItem([],ring.id),ring.id)).toEqual([{productId:ring.id,qty:2}]));
 it('ignores copied prices and uses current products',()=>{const items=sanitize([{productId:ring.id,qty:2,price:1}]);expect(subtotal(items,[ring])).toBe(6000);expect(subtotal(items,[{...ring,price:3200}])).toBe(6400);});
 it('preserves quantity controls and removal',()=>{const items=setQty(addItem([],ring.id),ring.id,3);expect(subtotal(items,[ring])).toBe(9000);expect(removeItem(items,ring.id)).toEqual([]);});
 it('rejects old placeholders and invalid persisted values',()=>expect(sanitize([{productId:'rings-prod-a',qty:1},{productId:ring.id,qty:-1}])).toEqual([]));
 it('reports unavailable products and excessive quantities',()=>{expect(bagIssues([{productId:ring.id,qty:6}],[ring])).toHaveLength(1);expect(bagIssues([{productId:ring.id,qty:1}],[{...ring,available:false}])).toHaveLength(1);expect(bagIssues([{productId:ring.id,qty:1}],[])).toHaveLength(1);});
});
