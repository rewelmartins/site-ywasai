import { describe, expect, it } from "vitest";

import { categories } from "@/data/menu";
import {
  isOpenAt,
  meetsMinimum,
  missingGroup,
  toggleOption,
  unitPrice,
  type CartLine,
} from "@/lib/order";

const find = (name: string) => {
  const item = categories.flatMap((c) => c.items).find((i) => i.name === name);
  if (!item) throw new Error(`missing ${name}`);
  return item;
};
const line = (unit: number, qty: number): CartLine => ({
  key: "k",
  itemId: "i",
  name: "n",
  unitPrice: unit,
  qty,
  choices: [],
  note: "",
});

describe("order rules", () => {
  it("requires R$ 20,00 as the minimum order", () => {
    expect(meetsMinimum([line(10, 1)])).toBe(false);
    expect(meetsMinimum([line(10, 2)])).toBe(true);
  });

  it("adds paid extras to the item price", () => {
    const item = find("Mix 300ml"); // R$ 17,00; "mais fruta" costs R$ 2,50 each
    const extra = item.groups[3] ?? "";
    expect(unitPrice(item, {})).toBe(17);
    expect(unitPrice(item, { [extra]: ["Banana", "Manga"] })).toBe(22);
  });

  it("blocks adding an item until its required questions are answered", () => {
    const item = find("Mix 300ml"); // "Aceita um presente?" is required
    expect(missingGroup(item, {})).toBe("Aceita um presente?");
    const gift = item.groups[4] ?? "";
    expect(missingGroup(item, { [gift]: ["Creme de Maracujá"] })).toBeNull();
  });

  it("respects the answer limit of a question", () => {
    expect(toggleOption(["a"], "b", 1)).toEqual(["b"]);
    expect(toggleOption(["a", "b"], "c", 2)).toEqual(["a", "b"]);
    expect(toggleOption(["a"], "b", 0)).toEqual(["a", "b"]);
  });

  it("follows the opening hours in São Paulo time", () => {
    // Monday 7 Dec 2026: open 19:00-21:00 (UTC-3)
    expect(isOpenAt(new Date("2026-12-07T21:59:00Z"))).toBe(false);
    expect(isOpenAt(new Date("2026-12-07T22:00:00Z"))).toBe(true);
    expect(isOpenAt(new Date("2026-12-08T00:00:00Z"))).toBe(false);
  });
});
