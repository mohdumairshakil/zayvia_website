import { createFileRoute, redirect } from '@tanstack/react-router';
import { adminAccess } from '@/lib/admin.functions';
import { AdminShell } from '@/components/admin/AdminShell';
export const Route=createFileRoute('/_authenticated/admin')({staticData:{sitemap:false},beforeLoad:async()=>{const result=await adminAccess();if(!result.isAdmin)throw redirect({to:'/admin/login'});},component:AdminShell});
