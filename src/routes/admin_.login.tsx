import { createFileRoute } from '@tanstack/react-router';
import { AuthPanel } from '@/components/admin/AuthPanel';
import { adminHead } from '@/lib/admin/schema';
export const Route=createFileRoute('/admin_/login')({head:()=>adminHead('Sign in'),component:()=> <AuthPanel mode="login"/>});
