import { Link, Outlet, useNavigate, useRouterState } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import { LayoutDashboard, Package, Plus, Images, Boxes, LogOut, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { assets } from '@/config/assets';
import { supabase } from '@/integrations/supabase/client';
export function AdminShell(){const queryClient=useQueryClient();const navigate=useNavigate();const pathname=useRouterState({select:s=>s.location.pathname});
 const nav=[{to:'/admin',label:'Overview',icon:LayoutDashboard},{to:'/admin/products',label:'Products',icon:Package},{to:'/admin/products/new',label:'Add product',icon:Plus},{to:'/admin/import',label:'Bulk import',icon:Images},{to:'/admin/inventory',label:'Inventory',icon:Boxes}] as const;
 async function logout(){await queryClient.cancelQueries();queryClient.clear();await supabase.auth.signOut();await navigate({to:'/admin/login',replace:true});}
 return <div className="admin-ui admin-layout min-h-screen"><aside className="admin-sidebar border-border bg-sidebar p-6"><Link to="/admin"><img src={assets.brand.wordmarkForest.src} alt="ZAYVIA" className="w-36"/></Link><p className="mb-8 mt-3 text-xs uppercase text-muted-foreground">Administration</p><nav aria-label="Administration" className="flex flex-col gap-2">{nav.map(n=><Button key={n.to} asChild variant={pathname===n.to?'secondary':'ghost'} className="justify-start"><Link to={n.to}><n.icon/>{n.label}</Link></Button>)}</nav><div className="mt-10 flex flex-col gap-2"><Button asChild variant="ghost" className="justify-start"><Link to="/"><ArrowUpRight/>View storefront</Link></Button><Button variant="ghost" className="justify-start" onClick={logout}><LogOut/>Sign out</Button></div></aside><div className="min-w-0"><header className="border-b border-border px-6 py-4 text-sm text-muted-foreground">ZAYVIA / Product studio</header><main id="main-content" tabIndex={-1} className="admin-content p-6 md:p-10"><Outlet/></main></div></div>;
}
