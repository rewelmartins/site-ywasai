import raw from "./menu.json";

export type Option = { name: string; price: number; max: number };
/** min = how many answers are required; max = 0 means no limit. */
export type Group = { title: string; min: number; max: number; options: Option[] };
export type Item = {
  id: string;
  name: string;
  description: string;
  price: number;
  img: string | null;
  groups: string[];
};
export type Category = { id: string; name: string; items: Item[] };

export const categories = raw.categories as Category[];
const groupsById = raw.groups as Record<string, Group>;

export function groupsFor(item: Item): { id: string; group: Group }[] {
  const out: { id: string; group: Group }[] = [];
  for (const id of item.groups) {
    const group = groupsById[id];
    if (group) out.push({ id, group });
  }
  return out;
}
