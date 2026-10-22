/** Pure cart logic. Stores only product IDs + quantities; prices always come from the catalogue. */
import { catalogue, type ProductRecord } from "@/config/catalogue";

export const MAX_QTY = 10;
export type CartItem = { productId: string; qty: number };
export type CartLine = { product: ProductRecord; qty: number; unitPrice: number; lineTotal: number };

const clampQty = (n: number) => Math.min(MAX_QTY, Math.max(1, Math.floor(n)));

/** Accepts unknown stored data; drops unknown/inactive products, bad quantities and merges duplicates. */
export function sanitize(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const merged = new Map<string, number>();
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const { productId, qty } = entry as Record<string, unknown>;
    if (typeof productId !== "string" || typeof qty !== "number" || !Number.isFinite(qty) || qty < 1) continue;
    if (!catalogue.find(productId)?.price) continue;
    merged.set(productId, clampQty((merged.get(productId) ?? 0) + qty));
  }
  return [...merged].map(([productId, qty]) => ({ productId, qty }));
}

export function addItem(items: CartItem[], productId: string, qty = 1): CartItem[] {
  return sanitize([...items, { productId, qty }]);
}

export function setQty(items: CartItem[], productId: string, qty: number): CartItem[] {
  if (qty < 1) return removeItem(items, productId);
  return sanitize(items.map((i) => (i.productId === productId ? { ...i, qty } : i)));
}

export function removeItem(items: CartItem[], productId: string): CartItem[] {
  return items.filter((i) => i.productId !== productId);
}

export function toLines(items: CartItem[]): CartLine[] {
  return items.flatMap((i) => {
    const product = catalogue.find(i.productId);
    if (!product?.price) return [];
    return [{ product, qty: i.qty, unitPrice: product.price, lineTotal: product.price * i.qty }];
  });
}

export const countItems = (items: CartItem[]) => items.reduce((n, i) => n + i.qty, 0);
export const subtotal = (items: CartItem[]) => toLines(items).reduce((n, l) => n + l.lineTotal, 0);
