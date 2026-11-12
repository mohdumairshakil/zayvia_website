import { createFileRoute } from '@tanstack/react-router';
import { AuthPanel } from '@/components/admin/AuthPanel';
import { adminHead } from '@/lib/admin/schema';
export const Route=createFileRoute('/reset-password')({staticData:{sitemap:false},head:()=>adminHead('Password recovery'),component:()=> <AuthPanel mode="reset"/>});
