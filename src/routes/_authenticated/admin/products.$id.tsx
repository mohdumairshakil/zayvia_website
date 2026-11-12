import { createFileRoute } from '@tanstack/react-router';
import { useSuspenseQuery, queryOptions } from '@tanstack/react-query';
import { getAdminProduct } from '@/lib/admin.functions';
import { ProductEditor } from '@/components/admin/ProductEditor';
import { adminHead } from '@/lib/admin/schema';
const productQuery=(id:string)=>queryOptions({queryKey:['admin','product',id],queryFn:()=>getAdminProduct({data:{id}})});
export const Route=createFileRoute('/_authenticated/admin/products/$id')({staticData:{sitemap:false},head:()=>adminHead('Edit product'),loader:({params,context})=>context.queryClient.ensureQueryData(productQuery(params.id)),component:EditProduct});
function EditProduct(){const {id}=Route.useParams();const {data}=useSuspenseQuery(productQuery(id));return <ProductEditor key={id} product={data}/>;}
