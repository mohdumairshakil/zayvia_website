import { createFileRoute } from '@tanstack/react-router';
import { ProductEditor } from '@/components/admin/ProductEditor';
import { adminHead } from '@/lib/admin/schema';
export const Route=createFileRoute('/_authenticated/admin/products/new')({head:()=>adminHead('Add product'),component:()=> <ProductEditor/>});
