import { createFileRoute } from '@tanstack/react-router';
import { ProductList, productsQuery } from '@/components/admin/ProductList';
import { adminHead } from '@/lib/admin/schema';
export const Route=createFileRoute('/_authenticated/admin/')({staticData:{sitemap:false},head:()=>adminHead('Overview'),loader:({context})=>context.queryClient.ensureQueryData(productsQuery()),component:()=> <ProductList overview/>});
