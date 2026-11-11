import { Link, useNavigate } from '@tanstack/react-router';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cartActions,useCart } from '@/hooks/use-cart';
import { formatINR } from '@/config/catalogue';
import type { ShopProduct } from '@/lib/products';
import { categories } from '@/config/content';
export function ProductCard({product:p}:{product:ShopProduct}){const navigate=useNavigate();const items=useCart();const qty=items.find(i=>i.productId===p.id)?.qty??0;const limit=Math.min(10,p.inventory??10);
 return <li id={p.id} data-sku={p.sku} className="flex flex-col gap-3 bg-background p-8 md:p-10"><Link to="/products/$id" params={{id:p.id}} className="group"><div className="mb-5 aspect-[4/5] overflow-hidden bg-secondary">{p.images[0]?.src?<img src={p.images[0].src} alt={p.name} loading="lazy" className="h-full w-full object-contain transition-zv group-hover:scale-[1.04]"/>:<div className="grid h-full place-items-center px-4 text-center text-sm text-muted-foreground">Photograph unavailable</div>}</div><p className="type-label text-muted-foreground">{categories.find(c=>c.slug===p.category)?.label}</p><h2 className="type-h2 mt-3 text-primary">{p.name}</h2></Link>{p.material&&<p className="text-sm text-muted-foreground">{p.material}</p>}{p.description&&<p className="line-clamp-2 text-sm text-muted-foreground">{p.description}</p>}<p className="type-button mt-auto pt-4 text-primary">{formatINR(p.price)}</p>{!p.available&&<p className="text-sm text-muted-foreground">Out of Stock</p>}<Button variant="outline" className="type-button mt-2 min-h-11 rounded-none border-primary text-primary transition-zv hover:bg-primary hover:text-primary-foreground" disabled={!p.available||qty>=limit} onClick={()=>{cartActions.add(p.id);toast.success(`${p.name} added to your bag`,{action:{label:'View bag',onClick:()=>navigate({to:'/cart'})}});}}>{!p.available?'Out of Stock':qty>=limit?'Quantity limit reached':'Add to bag'}</Button></li>;
}
