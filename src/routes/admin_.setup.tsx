import { createFileRoute } from '@tanstack/react-router';
import { AuthPanel } from '@/components/admin/AuthPanel';
import { adminHead } from '@/lib/admin/schema';
export const Route=createFileRoute('/admin_/setup')({staticData:{sitemap:false},head:()=>adminHead('Initial setup'),component:()=> <AuthPanel mode="setup"/>});
