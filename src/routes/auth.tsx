import { createFileRoute } from '@tanstack/react-router';
import { AuthPanel } from '@/components/admin/AuthPanel';
import { adminHead } from '@/lib/admin/schema';
export const Route=createFileRoute('/auth')({head:()=>adminHead('Account access'),component:()=> <AuthPanel mode="login"/>});
