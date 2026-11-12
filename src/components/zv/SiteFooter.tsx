import { Button } from '@/components/ui/button';
import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { assets } from "@/config/assets";
import { content, nav } from "@/config/content";

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
    setMsg(
      valid
        ? { ok: true, text: "Thank you. Sign-ups aren't connected yet, so your email has not been saved." }
        : { ok: false, text: "Please enter a valid email address." },
    );
  };

  return (
    <footer id="contact" className="surface-forest scroll-mt-20">
      <div className={compact ? "checkout-shell py-10" : "container-wide grid gap-16 py-20 md:py-28 lg:grid-cols-[1.2fr_1fr] lg:gap-24"}>
        <div className="flex flex-col gap-8">
          <img src={assets.brand.lockupIvory.src} alt={assets.brand.lockupIvory.alt} width={1562} height={554} loading="lazy" className={compact ? "w-40" : "w-56 md:w-72"} />
          <nav aria-label="Footer" className="flex flex-wrap gap-x-8 gap-y-3">
            {nav.map((n) => (
              <Link key={n.hash} to="/" hash={n.hash} className="link-zv type-nav text-on-dark-muted hover:text-on-dark">
                {n.label}
              </Link>
            ))}
          </nav>
        </div>

        {!compact && <div className="flex flex-col gap-5">
          <h2 className="type-h2 text-on-dark">{content.footer.newsletterTitle}</h2>
          <p className="text-on-dark-muted">{content.footer.newsletterBody}</p>
          <form onSubmit={submit} noValidate className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="nl-email" className="sr-only">Email address</label>
            <input
              id="nl-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              aria-invalid={msg ? !msg.ok : undefined}
              aria-describedby="nl-msg"
              className="min-w-0 flex-1 border-b border-hairline-dark bg-transparent py-3 text-on-dark placeholder:text-on-dark-muted focus:border-champagne focus:outline-none"
            />
            <Button variant="ghost" type="submit" className="btn-zv-light h-auto rounded-none">Subscribe</Button>
          </form>
          <p id="nl-msg" role="status" className="min-h-6 type-caption text-on-dark-muted">{msg?.text}</p>
        </div>}
      </div>
      <div className="container-wide flex flex-col gap-4 border-t border-hairline-dark py-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="type-caption text-on-dark-muted">© {new Date().getFullYear()} ZAYVIA. All rights reserved.</p>
        <ul className="flex gap-6">
          {content.footer.socials.map((s) => (
            <li key={s.label}>
              <a href={s.href} className="link-zv type-nav text-on-dark-muted hover:text-on-dark" aria-label={`${s.label} (link coming soon)`}>
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
