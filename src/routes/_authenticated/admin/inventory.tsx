import { createFileRoute } from '@tanstack/react-router';
import { ProductList, productsQuery } from '@/components/admin/ProductList';
import { adminHead } from '@/lib/admin/schema';
export const Route=createFileRoute('/_authenticated/admin/inventory')({staticData:{sitemap:false},head:()=>adminHead('Inventory'),loader:({context})=>context.queryClient.ensureQueryData(productsQuery()),component:()=> <ProductList inventory/>});
