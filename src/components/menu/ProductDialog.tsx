import { useEffect, useState } from "react";
import { Check, Minus, Plus } from "lucide-react";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { groupsFor, type Item } from "@/data/menu";
import { imageUrl } from "@/lib/images";
import {
  formatBRL,
  missingGroup,
  toggleOption,
  unitPrice,
  type CartLine,
  type Selection,
} from "@/lib/order";

type Props = { item: Item | null; onClose: () => void; onAdd: (line: CartLine) => void };

export function ProductDialog({ item, onClose, onAdd }: Props) {
  const [selection, setSelection] = useState<Selection>({});
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");

  useEffect(() => {
    setSelection({});
    setQty(1);
    setNote("");
  }, [item?.id]);

  if (!item) return null;
  const groups = groupsFor(item);
  const price = unitPrice(item, selection);
  const missing = missingGroup(item, selection);
  const photo = imageUrl(item.id);

  const add = () => {
    const choices = groups
      .map(({ id, group }) => ({ group: group.title, options: selection[id] ?? [] }))
      .filter((c) => c.options.length > 0);
    onAdd({
      key: `${item.id}-${Date.now()}`,
      itemId: item.id,
      name: item.name,
      unitPrice: price,
      qty,
      choices,
      note: note.trim(),
    });
    onClose();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[92dvh] max-w-xl flex-col gap-0 overflow-hidden rounded-t-3xl border-border bg-card p-0 sm:rounded-3xl">
        <div className="flex-1 overflow-y-auto">
          {photo && (
            <img src={photo} alt={item.name} className="aspect-[16/10] w-full object-cover" />
          )}
          <div className="p-5">
            <DialogTitle className="text-2xl font-bold">{item.name}</DialogTitle>
            <DialogDescription className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {item.description}
            </DialogDescription>
            <p className="mt-3 text-lg font-semibold text-lime">{formatBRL(item.price)}</p>
          </div>

          {groups.map(({ id, group }) => {
            const chosen = selection[id] ?? [];
            const full = group.max > 1 && chosen.length >= group.max;
            return (
              <fieldset key={id} className="border-t border-border">
                <legend className="sr-only">{group.title}</legend>
                <div className="flex items-center justify-between gap-3 bg-secondary px-5 py-3">
                  <div className="min-w-0">
                    <p className="font-serif text-base font-semibold text-gold">{group.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {group.max === 1
                        ? "Escolha 1 opção"
                        : group.max > 1
                          ? `Escolha até ${group.max} opções`
                          : "Escolha quantas quiser"}
                    </p>
                  </div>
                  {group.min > 0 && (
                    <span className="shrink-0 rounded-full bg-lime px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-lime-foreground">
                      Obrigatório
                    </span>
                  )}
                </div>
                <ul>
                  {group.options.map((option) => {
                    const active = chosen.includes(option.name);
                    return (
                      <li key={option.name} className="border-t border-border/60 first:border-t-0">
                        <button
                          type="button"
                          role={group.max === 1 ? "radio" : "checkbox"}
                          aria-checked={active}
                          disabled={!active && full}
                          onClick={() =>
                            setSelection((prev) => ({
                              ...prev,
                              [id]: toggleOption(prev[id] ?? [], option.name, group.max),
                            }))
                          }
                          className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-5 py-3 text-left text-sm transition-colors hover:bg-secondary/60 disabled:opacity-40"
                        >
                          <span className="min-w-0">
                            <span className="block">{option.name}</span>
                            {option.price > 0 && (
                              <span className="text-xs text-lime">
                                + {formatBRL(option.price)}
                              </span>
                            )}
                          </span>
                          <span
                            className={`flex size-5 shrink-0 items-center justify-center border ${group.max === 1 ? "rounded-full" : "rounded-md"} ${active ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/50"}`}
                          >
                            {active && <Check className="size-3.5" strokeWidth={3} />}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </fieldset>
            );
          })}

          <div className="border-t border-border p-5">
            <label htmlFor="item-note" className="text-sm font-medium">
              Alguma observação?
            </label>
            <textarea
              id="item-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={200}
              rows={2}
              placeholder="Ex: sem leite condensado"
              className="mt-2 w-full resize-none rounded-2xl border border-border bg-field px-3 py-2 text-sm outline-hidden placeholder:text-muted-foreground focus:border-primary"
            />
          </div>
        </div>

        <div className="border-t border-border bg-card p-4">
          {missing && (
            <p className="mb-3 text-center text-xs text-muted-foreground">
              Falta responder: {missing}
            </p>
          )}
          <div className="flex items-center gap-3">
            <div className="flex shrink-0 items-center rounded-full border border-input">
              <button
                type="button"
                aria-label="Diminuir quantidade"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex size-11 items-center justify-center"
              >
                <Minus className="size-4" />
              </button>
              <span className="w-6 text-center font-semibold" aria-live="polite">
                {qty}
              </span>
              <button
                type="button"
                aria-label="Aumentar quantidade"
                onClick={() => setQty((q) => q + 1)}
                className="flex size-11 items-center justify-center"
              >
                <Plus className="size-4" />
              </button>
            </div>
            <button
              type="button"
              disabled={missing !== null}
              onClick={add}
              className="flex h-11 min-w-0 flex-1 items-center justify-between gap-2 rounded-full bg-gradient-lime px-5 font-semibold text-lime-foreground shadow-lime transition-transform active:scale-[0.98] disabled:opacity-40 disabled:shadow-none"
            >
              <span>Adicionar</span>
              <span>{formatBRL(price * qty)}</span>
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
