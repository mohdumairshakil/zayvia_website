import { createFileRoute } from '@tanstack/react-router';
import { productsQuery } from '@/components/admin/ProductList';
import { ImportStudio } from '@/components/admin/ImportStudio';
import { adminHead } from '@/lib/admin/schema';
export const Route=createFileRoute('/_authenticated/admin/import')({staticData:{sitemap:false},head:()=>adminHead('Bulk import'),loader:({context})=>context.queryClient.ensureQueryData(productsQuery()),component:ImportStudio});
