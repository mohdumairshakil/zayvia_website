import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { addressSchema } from "@/lib/checkout";

export const listAddresses = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("saved_addresses").select("id,label,address").eq("user_id", context.userId).order("created_at", { ascending: false });
  if (error) throw new Error("Couldn't load saved addresses.");
  return (data ?? []).flatMap((row) => { const parsed = addressSchema.safeParse(row.address); return parsed.success ? [{ id: row.id, label: row.label, address: parsed.data }] : []; });
});
export const saveAddress = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((raw) => z.object({ id: z.string().uuid().optional(), label: z.string().trim().min(1).max(60), address: addressSchema }).parse(raw)).handler(async ({ data, context }) => {
  const row = { label: data.label, address: data.address, user_id: context.userId };
  const query = data.id ? context.supabase.from("saved_addresses").update(row).eq("id", data.id).eq("user_id", context.userId) : context.supabase.from("saved_addresses").insert(row);
  const { data: saved, error } = await query.select("id").single();
  if (error || !saved) throw new Error("Couldn't save this address.");
  return saved.id;
});
export const deleteAddress = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((raw) => z.object({ id: z.string().uuid() }).parse(raw)).handler(async ({ data, context }) => {
  const { error } = await context.supabase.from("saved_addresses").delete().eq("id", data.id).eq("user_id", context.userId);
  if (error) throw new Error("Couldn't remove this address.");
  return { ok: true };
});