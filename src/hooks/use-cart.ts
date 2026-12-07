import { useCallback, useEffect, useState } from "react";
import type { CartLine } from "@/lib/order";

const KEY = "ywasai-cart";

export function useCart() {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Storage is read after mount so the server-rendered page and the first client render match.
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(KEY);
      if (saved) setLines(JSON.parse(saved) as CartLine[]);
    } catch {
      // A corrupt or blocked storage just means an empty cart.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(lines));
    } catch {
      // Ignore: the cart still works for this visit.
    }
  }, [lines, loaded]);

  const add = useCallback((line: CartLine) => setLines((prev) => [...prev, line]), []);
  const setQty = useCallback(
    (key: string, qty: number) =>
      setLines((prev) =>
        qty <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, qty } : l)),
      ),
    [],
  );
  const clear = useCallback(() => setLines([]), []);

  return { lines, add, setQty, clear };
}
