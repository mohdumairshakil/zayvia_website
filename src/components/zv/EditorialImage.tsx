import { useState } from "react";
import type { ImageAsset } from "@/config/assets";
import { cn } from "@/lib/utils";

/** Use contained originals/cutouts: never trim chains or product edges. */
export function EditorialImage({ asset, className }: { asset: ImageAsset; className?: string }) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  return (
    <div className={cn("ratio-portrait relative overflow-hidden bg-secondary/50", className)} aria-busy={Boolean(asset.src && !loaded && !failed)}>
      {asset.src && !failed ? <img
        src={asset.src} alt={asset.alt} width={asset.width} height={asset.height}
        loading="lazy" decoding="async" className="h-full w-full object-contain transition-zv"
        onLoad={() => setLoaded(true)} onError={() => setFailed(true)}
      /> : <div role="img" aria-label={asset.alt} className="flex h-full items-center justify-center text-muted-foreground type-caption">Image unavailable</div>}
    </div>
  );
}