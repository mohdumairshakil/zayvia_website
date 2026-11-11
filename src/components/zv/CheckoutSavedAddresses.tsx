import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Pencil, Plus, Trash2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { deleteAddress, listAddresses, saveAddress } from "@/lib/addresses.functions";
import { addressSchema, addressText, emptyAddress, type DeliveryAddress } from "@/lib/checkout";

export function CheckoutSavedAddresses({ address, onSelect, disabled }: { address: DeliveryAddress; onSelect: (a: DeliveryAddress) => void; disabled: boolean }) {
  const list = useServerFn(listAddresses), save = useServerFn(saveAddress), remove = useServerFn(deleteAddress);
  const [signedIn, setSignedIn] = useState(false);
  const [rows, setRows] = useState<Awaited<ReturnType<typeof listAddresses>>>([]);
  const [selected, setSelected] = useState<string | undefined>();
  const [label, setLabel] = useState("Home");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const reload = async () => setRows(await list());
  useEffect(() => { let live = true; supabase.auth.getUser().then(async ({ data }) => { if (!live || !data.user) return; setSignedIn(true); try { const rows = await list(); if (live) setRows(rows); } catch { if (live) setMessage("Saved addresses are unavailable. You can still enter a delivery address."); } }); return () => { live = false; }; }, [list]);
  if (!signedIn) return null;
  return <div className="mb-6 border-b border-border pb-6"><div className="mb-4 flex items-center justify-between gap-3"><p className="text-sm font-medium">Saved addresses</p><Button variant="ghost" type="button" disabled={disabled || busy} onClick={() => { setSelected(undefined); setLabel("Home"); onSelect({ ...emptyAddress }); }}><Plus />New address</Button></div><ul className="space-y-3">{rows.map((row) => <li key={row.id} className="flex items-start gap-2 border border-border p-3"><Button variant="ghost" className="h-auto min-w-0 flex-1 justify-start whitespace-normal text-left" type="button" disabled={disabled || busy} onClick={() => { setSelected(row.id); setLabel(row.label); onSelect(row.address); }}><span className="min-w-0"><span className="flex items-center gap-2">{selected === row.id && <Check className="size-3" />}{row.label}</span><span className="mt-1 block text-xs font-normal text-muted-foreground">{addressText(row.address)}, {row.address.city}, {row.address.state} {row.address.pincode}</span></span></Button><Button variant="ghost" size="icon" aria-label={`Edit ${row.label} address`} title={`Edit ${row.label} address`} type="button" disabled={disabled || busy} onClick={() => { setSelected(row.id); setLabel(row.label); onSelect(row.address); }}><Pencil /></Button><Button variant="ghost" size="icon" type="button" aria-label={`Delete ${row.label} address`} title={`Delete ${row.label} address`} disabled={disabled || busy} onClick={async () => { if (!window.confirm("Remove this saved address?")) return; setBusy(true); try { await remove({ data: { id: row.id } }); if (selected === row.id) setSelected(undefined); await reload(); setMessage("Address removed."); } catch { setMessage("Couldn't remove this address."); } finally { setBusy(false); } }}><Trash2 /></Button></li>)}</ul><div className="mt-4 flex flex-wrap items-end gap-3"><div className="min-w-0 flex-1 space-y-1"><Label htmlFor="address-label" className="text-xs">Address label</Label><Input id="address-label" value={label} maxLength={60} onChange={(e) => setLabel(e.target.value)} disabled={disabled || busy} /></div><Button variant="outline" type="button" disabled={disabled || busy} onClick={async () => { if (!addressSchema.safeParse(address).success || !label.trim()) { setMessage("Complete the delivery address and label before saving."); return; } setBusy(true); try { const id = await save({ data: { id: selected, label, address } }); setSelected(id); await reload(); setMessage("Address saved."); } catch { setMessage("Couldn't save this address."); } finally { setBusy(false); } }}>{busy ? "Saving…" : selected ? "Update address" : "Save address"}</Button></div><p role="status" className="mt-2 text-xs text-muted-foreground">{message}</p></div>;
}