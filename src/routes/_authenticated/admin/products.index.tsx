import { createFileRoute } from '@tanstack/react-router';
import { ProductList, productsQuery } from '@/components/admin/ProductList';
import { adminHead } from '@/lib/admin/schema';
export const Route=createFileRoute('/_authenticated/admin/products/')({staticData:{sitemap:false},head:()=>adminHead('Products'),loader:({context})=>context.queryClient.ensureQueryData(productsQuery()),component:ProductList});
