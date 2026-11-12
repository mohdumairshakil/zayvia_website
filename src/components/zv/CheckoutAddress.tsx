import { useEffect, useRef, useState } from "react";
import { Check, Loader2, MapPin } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { emptyAddress, postalLocation, shippingCountries, type DeliveryAddress } from "@/lib/checkout";

export function CheckoutField({ id, label, error, ...props }: React.ComponentProps<typeof Input> & { label: string; error?: string | undefined }) {
  return <div className="min-w-0 space-y-2"><Label htmlFor={id} className="text-sm font-normal">{label}</Label><Input id={id} className="h-12 rounded-none bg-background shadow-none" aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...props} />{error && <p id={`${id}-error`} className="text-xs text-destructive" role="alert">{error}</p>}</div>;
}

export function CheckoutAddress({ value, onChange, prefix = "shipping", errors = {}, disabled = false }: { value: DeliveryAddress; onChange: (address: DeliveryAddress) => void; prefix?: string; errors?: Record<string, string>; disabled?: boolean }) {
  const [lookup, setLookup] = useState<"idle" | "loading" | "found" | "failed">("idle");
  const [localities, setLocalities] = useState<string[]>([]);
  const latest = useRef({ value, onChange });
  latest.current = { value, onChange };
  useEffect(() => {
    setLookup("idle"); setLocalities([]);
    if (!/^[1-9]\d{5}$/.test(value.pincode)) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLookup("loading");
      const timeout = window.setTimeout(() => controller.abort(), 8000);
      try {
        const res = await fetch(`https://api.postalpincode.in/pincode/${value.pincode}`, { signal: controller.signal });
        const location = res.ok ? postalLocation(await res.json()) : null;
        if (latest.current.value.pincode !== value.pincode) return;
        if (location) { latest.current.onChange({ ...latest.current.value, city: location.city, state: location.state }); setLocalities(location.localities); setLookup("found"); }
        else setLookup("failed");
      } catch { if (latest.current.value.pincode === value.pincode) setLookup("failed"); }
      finally { window.clearTimeout(timeout); }
    }, 500);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [value.pincode]);
  const update = (key: keyof DeliveryAddress, text: string) => onChange({ ...value, [key]: text });
  const fields = [
    { key: "line1", label: "House / flat / building number", placeholder: "House no., flat, building name", autoComplete: "address-line1" },
    { key: "line2", label: "Street / locality / area", placeholder: "Street, locality or area", autoComplete: "address-line2" },
    { key: "pincode", label: "PIN code", placeholder: "6-digit PIN code", autoComplete: "postal-code" },
    { key: "city", label: "City", placeholder: "City", autoComplete: "address-level2" },
    { key: "state", label: "State", placeholder: "State", autoComplete: "address-level1" },
    { key: "landmark", label: "Nearby landmark (optional)", placeholder: "A nearby landmark", autoComplete: "off" },
  ] as const;
  return <div className="grid gap-5 sm:grid-cols-2">
    <div className="space-y-2 sm:col-span-2"><Label htmlFor={`${prefix}-country`} className="text-sm font-normal">Country</Label><Select value={value.country} onValueChange={(country) => { const configured = shippingCountries.find((c) => c.code === country); if (configured) onChange({ ...emptyAddress, country: configured.code }); }} disabled={disabled}><SelectTrigger id={`${prefix}-country`} className="h-12 rounded-none shadow-none"><SelectValue /></SelectTrigger><SelectContent>{shippingCountries.map((c) => <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>)}</SelectContent></Select><p className="text-xs text-muted-foreground">Delivery outside India is not configured.</p></div>
    {fields.map((f) => <div key={f.key} className={f.key === "city" || f.key === "state" ? "min-w-0" : "sm:col-span-2"}>
      <CheckoutField id={`${prefix}-${f.key}`} label={f.label} placeholder={f.placeholder} autoComplete={f.autoComplete === "off" ? "off" : `${prefix === "shipping" ? "shipping" : "billing"} ${f.autoComplete}`} value={value[f.key]} onChange={(e) => update(f.key, e.target.value)} required={f.key !== "landmark"} maxLength={f.key === "pincode" ? 6 : f.key === "city" || f.key === "state" ? 80 : 160} inputMode={f.key === "pincode" ? "numeric" : "text"} error={errors[`${prefix}.${f.key}`]} disabled={disabled} />
      {f.key === "pincode" && <div role="status" className="mt-2 flex min-h-5 items-start gap-2 text-xs text-muted-foreground">{lookup === "loading" ? <><Loader2 className="checkout-spinner size-3.5 shrink-0" />Finding your location…</> : lookup === "found" ? <><Check className="size-3.5 shrink-0 text-primary" />PIN code recognised. City and state can be edited.</> : lookup === "failed" ? <><MapPin className="size-3.5 shrink-0" />Location lookup unavailable. Enter city and state manually.</> : null}</div>}
    </div>)}
    {localities.length > 1 && <div className="space-y-2 sm:col-span-2"><Label htmlFor={`${prefix}-locality`} className="text-sm font-normal">Post office locality (optional)</Label><Select onValueChange={(name) => update("line2", name)} disabled={disabled}><SelectTrigger id={`${prefix}-locality`} className="h-12 rounded-none shadow-none"><SelectValue placeholder="Choose a locality" /></SelectTrigger><SelectContent>{localities.map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}</SelectContent></Select></div>}
  </div>;
}