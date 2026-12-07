import { groupsFor, type Item } from "@/data/menu";
import { store } from "@/data/store";

/** groupId -> chosen option names */
export type Selection = Record<string, string[]>;

export type CartLine = {
  key: string;
  itemId: string;
  name: string;
  unitPrice: number;
  qty: number;
  choices: { group: string; options: string[] }[];
  note: string;
};

export type Checkout = {
  customer: string;
  mode: "delivery" | "pickup";
  address: string;
  payment: string;
  change: string;
};

export const formatBRL = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function unitPrice(item: Item, selection: Selection): number {
  let total = item.price;
  for (const { id, group } of groupsFor(item)) {
    const chosen = selection[id] ?? [];
    for (const option of group.options) {
      if (chosen.includes(option.name)) total += option.price;
    }
  }
  return Math.round(total * 100) / 100;
}

/** Title of the first group that still needs an answer, or null when the item can be added. */
export function missingGroup(item: Item, selection: Selection): string | null {
  for (const { id, group } of groupsFor(item)) {
    if ((selection[id]?.length ?? 0) < group.min) return group.title;
  }
  return null;
}

/** Toggles an option, respecting the group's limit (a limit of 1 swaps the choice). */
export function toggleOption(current: string[], option: string, max: number): string[] {
  if (current.includes(option)) return current.filter((o) => o !== option);
  if (max === 1) return [option];
  if (max > 0 && current.length >= max) return current;
  return [...current, option];
}

export function cartTotal(lines: CartLine[]): number {
  const sum = lines.reduce((acc, line) => acc + line.unitPrice * line.qty, 0);
  return Math.round(sum * 100) / 100;
}

export function meetsMinimum(lines: CartLine[]): boolean {
  return cartTotal(lines) >= store.minOrder;
}

/** Whether the store is open at the given instant, judged in São Paulo time (UTC-3, no DST). */
export function isOpenAt(date: Date): boolean {
  const local = new Date(date.getTime() - 3 * 60 * 60 * 1000);
  const hours = store.hours[local.getUTCDay()];
  if (!hours) return false;
  const minutes = local.getUTCHours() * 60 + local.getUTCMinutes();
  const toMinutes = (t: string) => {
    const [h, m] = t.split(":");
    return Number(h ?? 0) * 60 + Number(m ?? 0);
  };
  return minutes >= toMinutes(hours.open) && minutes < toMinutes(hours.close);
}

export function buildOrderMessage(lines: CartLine[], checkout: Checkout): string {
  const out: string[] = [`*Novo pedido - ${store.name}*`, ""];
  for (const line of lines) {
    out.push(`*${line.qty}x ${line.name}* - ${formatBRL(line.unitPrice * line.qty)}`);
    for (const choice of line.choices) {
      out.push(`  ${choice.group} ${choice.options.join(", ")}`);
    }
    if (line.note) out.push(`  Obs: ${line.note}`);
  }
  out.push("", `*Subtotal:* ${formatBRL(cartTotal(lines))}`);
  if (checkout.mode === "delivery") {
    out.push(`*Entrega:* ${checkout.address}`, `(taxa de entrega de ${store.deliveryFee} a confirmar)`);
  } else {
    out.push("*Retirada na loja*");
  }
  out.push(`*Pagamento:* ${checkout.payment}`);
  if (checkout.payment === "Dinheiro" && checkout.change) {
    out.push(`*Troco para:* ${checkout.change}`);
  }
  out.push(`*Nome:* ${checkout.customer}`);
  return out.join("\n");
}

export function whatsappUrl(message: string): string {
  return `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(message)}`;
}
