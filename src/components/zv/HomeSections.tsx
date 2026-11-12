import { Pause, Play } from 'lucide-react';
import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { assets } from "@/config/assets";
import { categories, content } from "@/config/content";
import { useSuspenseQuery } from "@tanstack/react-query";
import { shopProductsQuery } from "@/lib/product-queries";
import { signatureProducts } from "@/lib/products";
import { formatINR } from "@/config/catalogue";
import { Img, Reveal, StarDivider, TextLink } from "./primitives";

export function Hero() {
  const v = assets.hero.video;
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMotionAllowed(!preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  return (
    <section id="top" aria-label="ZAYVIA" className="hero-zv relative w-full overflow-hidden surface-midnight">
      {/* Poster renders first; video sits on top once it can play. */}
      <img src={v.poster.src ?? undefined} alt="" aria-hidden className="hero-background absolute inset-0 h-full w-full object-cover" />
      {motionAllowed && !videoFailed && !paused && <video
        className="hero-video hero-background absolute inset-0 h-full w-full object-cover"
        src={v.src ?? undefined}
        poster={v.poster.src ?? undefined}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden
        onError={() => setVideoFailed(true)}
      />}
      {motionAllowed && <Button variant="ghost" size="icon" aria-label={paused?'Play background video':'Pause background video'} aria-pressed={paused} className="absolute bottom-4 right-4 z-20 text-on-dark" onClick={()=>setPaused(!paused)}>{paused?<Play aria-hidden/>:<Pause aria-hidden/>}</Button>}
      <div className="hero-scrim absolute inset-0" aria-hidden />
      <div className="hero-content relative z-10 flex h-full flex-col items-center justify-center text-center">
        <h1 className="sr-only">ZAYVIA — Jewellery for your story</h1>
        <img src={assets.brand.wordmarkIvory.src} alt={assets.brand.wordmarkIvory.alt} width={assets.brand.wordmarkIvory.width} height={assets.brand.wordmarkIvory.height} className="hero-wordmark" />
        <StarDivider className="hero-signature text-champagne" width="w-44" />
        <p className="hero-tagline type-label">
          {content.hero.tagline}
        </p>
        <div className="hero-cta-space" aria-hidden />
        <Button asChild variant="ghost" className="hero-cta btn-zv-outline h-auto rounded-none shadow-none">
          <Link to="/" hash="collections">{content.hero.cta} <span aria-hidden>→</span></Link>
        </Button>
      </div>
    </section>
  );
}

export function Philosophy() {
  const c = content.philosophy;
  return (
    <section className="section-y">
      <div className="container-wide grid items-center gap-12 md:grid-cols-[1.15fr_1fr] md:gap-16 lg:gap-28">
        <Reveal variant="mask" className="ratio-portrait overflow-hidden">
          <Img asset={assets.editorial} />
        </Reveal>
        <Reveal delay={150} className="measure flex flex-col gap-7">
          <p className="type-label text-muted-foreground">{c.label}</p>
          <h2 className="type-h1 text-primary">{c.title}</h2>
          <StarDivider className="text-champagne" width="w-24" />
          <p className="font-serif text-2xl leading-snug text-foreground md:text-[1.75rem]">“{c.quote}”</p>
          <TextLink hash="story">{c.cta}</TextLink>
        </Reveal>
      </div>
    </section>
  );
}

export function Collections() {
  return (
    <section id="collections" className="section-y scroll-mt-16 bg-secondary/50">
      <div className="container-wide">
        <Reveal className="mb-12 flex flex-col items-center gap-4 text-center md:mb-16">
          <p className="type-label text-muted-foreground">{content.collections.label}</p>
          <h2 className="type-h2 text-primary">{content.collections.title}</h2>
        </Reveal>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-5 lg:gap-8">
          {categories.map((cat, i) => (
            <Reveal as="li" key={cat.slug} delay={i * 120}>
              <Link
                to="/collections/$category"
                params={{ category: cat.slug }}
                className="card-zv group flex flex-col items-center gap-5"
              >
                <div className="ratio-tall w-full overflow-hidden">
                  <Img asset={assets.categories[cat.slug]} className="zoom-zv" />
                </div>
                <span className="type-label text-primary text-sm">{cat.label}</span>
                <StarDivider className="divider-grow text-champagne" width="w-12" />
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Materials() {
  const c = content.materials;
  return (
    <section className="section-y">
      <div className="container-wide grid gap-12 lg:grid-cols-[1fr_3fr] lg:gap-16">
        <Reveal className="flex flex-col gap-6 lg:pt-8">
          <p className="type-label text-muted-foreground">{c.label}</p>
          <p className="font-serif text-3xl leading-tight text-primary md:text-4xl">“{c.quote}”</p>
          <TextLink hash="story">{c.cta}</TextLink>
        </Reveal>
        <ul className="grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-5">
          {c.items.map((m, i) => (
            <Reveal as="li" key={m.key} delay={i * 140} className="flex flex-col gap-4">
              <div className="ratio-portrait overflow-hidden">
                <Img asset={assets.materials[m.key]} />
              </div>
              <p className="type-label text-center text-primary">{m.label}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** Image-only interlude; the brand statement lives in Story. */
export function Campaign() {
  return (
    <section aria-label="Campaign" className="surface-forest py-16 md:py-24 overflow-hidden">
      <div className="container-wide grid items-center gap-10 lg:grid-cols-12 lg:gap-0">
        <Reveal variant="mask" className="ratio-landscape overflow-hidden lg:col-span-8">
          <Img asset={assets.campaign.main} />
        </Reveal>
        <Reveal delay={200} className="hidden ratio-portrait overflow-hidden lg:col-span-3 lg:col-start-10 lg:block">
          <Img asset={assets.campaign.detail} />
        </Reveal>
      </div>
    </section>
  );
}

/** Ready for verified featured products; honest empty state until then. */
export function HeroProducts() {
  const c = content.heroProducts;
  const { data: products } = useSuspenseQuery(shopProductsQuery());
  const items = signatureProducts(products);
  return (
    <section id="hero-products" aria-labelledby="hero-products-title" className="section-y scroll-mt-16">
      <div className="container-wide">
        <Reveal className="mb-10 flex flex-col items-center gap-4 text-center">
          <p className="type-label text-muted-foreground">{c.label}</p>
          <h2 id="hero-products-title" className="type-h2 text-primary">{c.title}</h2>
        </Reveal>
        {items.length === 0 ? (
          <p className="measure mx-auto text-center text-muted-foreground">{c.empty}</p>
        ) : (
          <ul className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-4">
            {items.map((p) => (
              <li key={p.id} className="w-64 shrink-0 snap-start">
                <Link to="/products/$id" params={{id:p.id}}>
                  {p.images[0]?.src && <img src={p.images[0].src} alt={p.name} loading="lazy" className="mb-4 aspect-[4/5] w-full object-contain"/>}
                  <p className="type-label text-primary">{p.name}</p>
                  <p className="mt-3 text-sm text-primary">{formatINR(p.price)}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export function Story() {
  const c = content.story;
  return (
    <section id="story" className="surface-forest section-y scroll-mt-16">
      <Reveal className="container-wide mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
        <p className="type-label text-champagne">{c.label}</p>
        <StarDivider className="text-champagne" width="w-24" />
        <p className="font-serif text-3xl leading-tight text-on-dark md:text-5xl">“{c.quote}”</p>
        <TextLink hash="about" tone="light">{c.cta}</TextLink>
      </Reveal>
    </section>
  );
}

export function About() {
  const c = content.about;
  return (
    <section id="about" className="section-y scroll-mt-16">
      <div className="container-wide">
        <Reveal variant="mask" className="ratio-cinema overflow-hidden max-md:aspect-[4/3]">
          <Img asset={assets.story} />
        </Reveal>
        <Reveal className="mx-auto mt-14 flex max-w-2xl flex-col items-center gap-6 text-center md:mt-20">
          <p className="type-label text-muted-foreground">{c.label}</p>
          <StarDivider className="text-champagne" width="w-24" />
          <p className="font-serif text-2xl leading-snug text-primary md:text-[2rem]">“{c.quote}”</p>
          <TextLink hash="contact">{c.cta}</TextLink>
        </Reveal>
      </div>
    </section>
  );
}
