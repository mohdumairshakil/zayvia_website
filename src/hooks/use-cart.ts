import { useSyncExternalStore } from "react";
import { addItem, removeItem, sanitize, setQty, type CartItem } from "@/lib/cart";

const KEY = "zayvia.cart.v1";
const EMPTY: CartItem[] = [];
let state: CartItem[] | null = null;
const listeners = new Set<() => void>();

function load(): CartItem[] {
  try {
    return sanitize(JSON.parse(localStorage.getItem(KEY) ?? "[]"));
  } catch {
    return [];
  }
}
function emit() {
  listeners.forEach((l) => l());
}
function commit(next: CartItem[]) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: keep in memory */
  }
  emit();
}
function current() {
  if (state === null) state = load();
  return state;
}
function subscribe(l: () => void) {
  listeners.add(l);
  if (state === null) {
    state = load();
    queueMicrotask(emit);
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      state = load();
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export const cartActions = {
  add: (id: string) => commit(addItem(current(), id)),
  setQty: (id: string, qty: number) => commit(setQty(current(), id, qty)),
  remove: (id: string) => commit(removeItem(current(), id)),
  clear: () => commit([]),
};

export function useCart(): CartItem[] {
  return useSyncExternalStore(subscribe, () => state ?? EMPTY, () => EMPTY);
}
