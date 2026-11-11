import { queryOptions } from '@tanstack/react-query';
import { publishedProducts } from '@/lib/products.functions';
export const shopProductsQuery=()=>queryOptions({queryKey:['shop','products'],queryFn:()=>publishedProducts(),staleTime:15000,refetchOnWindowFocus:true,refetchInterval:60000});
