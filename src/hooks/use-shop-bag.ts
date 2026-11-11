import { useSuspenseQuery } from '@tanstack/react-query';
import { useCart } from '@/hooks/use-cart';
import { shopProductsQuery } from '@/lib/product-queries';
import { bagIssues,subtotal,toLines } from '@/lib/cart';
export function useShopBag(){const items=useCart();const {data:products,refetch}=useSuspenseQuery(shopProductsQuery());return {items,products,lines:toLines(items,products),total:subtotal(items,products),issues:bagIssues(items,products),refetch};}
