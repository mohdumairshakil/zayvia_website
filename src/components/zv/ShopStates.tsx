import { Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
export function ShopError({error}:ErrorComponentProps){const router=useRouter();return <><SiteHeader/><main className="container-wide min-h-96 py-32"><h1 className="type-h2 text-primary">The collection is temporarily unavailable</h1><p role="alert" className="mt-6 text-muted-foreground">{error instanceof Error?error.message:'Please try again in a moment.'}</p><Button variant="outline" className="mt-8" onClick={()=>router.invalidate()}>Try again</Button></main><SiteFooter/></>;}
export function ShopNotFound(){return <><SiteHeader/><main className="container-wide min-h-96 py-32"><h1 className="type-h2 text-primary">This piece is no longer available</h1><Button asChild variant="outline" className="mt-8"><Link to="/" hash="collections">Explore collections</Link></Button></main><SiteFooter/></>;}
export function ShopPending(){return <><SiteHeader/><main className="container-wide min-h-screen pt-32"><p role="status" className="type-label text-muted-foreground">Loading the collection…</p><div className="mt-8 grid min-h-96 gap-6 sm:grid-cols-2 lg:grid-cols-3">{[1,2,3].map(i=><div key={i} className="aspect-[4/5] bg-secondary"/>)}</div></main></>;}
