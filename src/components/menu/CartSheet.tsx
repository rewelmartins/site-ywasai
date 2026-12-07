import { useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";

import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { store } from "@/data/store";
import { imageUrl } from "@/lib/images";
import {
  buildOrderMessage,
  cartTotal,
  formatBRL,
  meetsMinimum,
  whatsappUrl,
  type CartLine,
} from "@/lib/order";

type Props = {
  open: boolean;
  onClose: () => void;
  lines: CartLine[];
  setQty: (key: string, qty: number) => void;
  isOpen: boolean | null;
};

const field =
  "mt-1.5 w-full rounded-2xl border border-border bg-field px-3.5 py-3 text-sm outline-hidden placeholder:text-muted-foreground focus:border-primary";

export function CartSheet({ open, onClose, lines, setQty, isOpen }: Props) {
  const [customer, setCustomer] = useState("");
  const [mode, setMode] = useState<"delivery" | "pickup">("delivery");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState<string>(store.payments[0]);
  const [change, setChange] = useState("");

  const total = cartTotal(lines);
  const minimumOk = meetsMinimum(lines);
  const formOk = customer.trim() !== "" && (mode === "pickup" || address.trim() !== "");
  const canSend = lines.length > 0 && minimumOk && formOk;

  const href = whatsappUrl(
    buildOrderMessage(lines, {
      customer: customer.trim(),
      mode,
      address: address.trim(),
      payment,
      change: change.trim(),
    }),
  );

  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="flex w-full flex-col gap-0 border-border bg-card p-0 sm:max-w-md">
        <div className="border-b border-border p-5">
          <SheetTitle className="text-2xl font-bold">Seu pedido</SheetTitle>
          <SheetDescription className="text-sm text-muted-foreground">
            Revise e envie direto pelo WhatsApp.
          </SheetDescription>
        </div>

        <div className="flex-1 overflow-y-auto">
          {lines.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">
              Seu carrinho está vazio. Escolha um açaí no cardápio.
            </p>
          ) : (
            <>
              <ul className="divide-y divide-border">
                {lines.map((line) => (
                  <li key={line.key} className="p-5">
                    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] gap-3">
                      <div className="size-16 overflow-hidden rounded-2xl bg-secondary">
                        {imageUrl(line.itemId) && (
                          <img
                            src={imageUrl(line.itemId)}
                            alt=""
                            width={64}
                            height={64}
                            className="size-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium">{line.name}</p>
                        {line.choices.map((c) => (
                          <p key={c.group} className="text-xs text-muted-foreground">
                            {c.options.join(", ")}
                          </p>
                        ))}
                        {line.note && (
                          <p className="text-xs italic text-muted-foreground">Obs: {line.note}</p>
                        )}
                      </div>
                      <p className="shrink-0 font-semibold text-lime">
                        {formatBRL(line.unitPrice * line.qty)}
                      </p>
                    </div>
                    <div className="mt-3 inline-flex items-center rounded-full border border-input">
                      <button
                        type="button"
                        aria-label={line.qty === 1 ? `Remover ${line.name}` : `Diminuir ${line.name}`}
                        onClick={() => setQty(line.key, line.qty - 1)}
                        className="flex size-9 items-center justify-center"
                      >
                        {line.qty === 1 ? <Trash2 className="size-4" /> : <Minus className="size-4" />}
                      </button>
                      <span className="w-6 text-center text-sm font-semibold">{line.qty}</span>
                      <button
                        type="button"
                        aria-label={`Aumentar ${line.name}`}
                        onClick={() => setQty(line.key, line.qty + 1)}
                        className="flex size-9 items-center justify-center"
                      >
                        <Plus className="size-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="space-y-4 border-t border-border p-5 text-sm">
                <div>
                  <label htmlFor="cart-name" className="font-medium">
                    Seu nome
                  </label>
                  <input
                    id="cart-name"
                    value={customer}
                    onChange={(e) => setCustomer(e.target.value)}
                    maxLength={80}
                    className={field}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Como receber">
                  {(["delivery", "pickup"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      role="radio"
                      aria-checked={mode === m}
                      onClick={() => setMode(m)}
                      className={`rounded-full border px-3 py-2.5 font-medium transition-colors ${mode === m ? "border-transparent bg-gradient-primary text-primary-foreground" : "border-border bg-card text-muted-foreground"}`}
                    >
                      {m === "delivery" ? "Delivery" : "Retirada"}
                    </button>
                  ))}
                </div>

                {mode === "delivery" ? (
                  <div>
                    <label htmlFor="cart-address" className="font-medium">
                      Endereço de entrega
                    </label>
                    <textarea
                      id="cart-address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      maxLength={200}
                      rows={2}
                      placeholder="Rua, número, bairro e complemento"
                      className={`${field} resize-none`}
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                      Taxa de entrega de {store.deliveryFee}, confirmada pela loja no WhatsApp.
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">Retire em: {store.address}</p>
                )}

                <div>
                  <label htmlFor="cart-payment" className="font-medium">
                    Pagamento na entrega
                  </label>
                  <select
                    id="cart-payment"
                    value={payment}
                    onChange={(e) => setPayment(e.target.value)}
                    className={field}
                  >
                    {store.payments.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                {payment === "Dinheiro" && (
                  <div>
                    <label htmlFor="cart-change" className="font-medium">
                      Troco para quanto? (opcional)
                    </label>
                    <input
                      id="cart-change"
                      value={change}
                      onChange={(e) => setChange(e.target.value)}
                      maxLength={20}
                      placeholder="Ex: R$ 50,00"
                      className={field}
                    />
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {lines.length > 0 && (
          <div className="border-t border-border p-5">
            <div className="mb-3 flex items-baseline justify-between">
              <span className="font-semibold">Subtotal</span>
              <span className="font-serif text-2xl font-bold text-lime">{formatBRL(total)}</span>
            </div>
            {!minimumOk && (
              <p className="mb-3 text-xs text-destructive">
                O pedido mínimo é de {formatBRL(store.minOrder)}. Faltam{" "}
                {formatBRL(store.minOrder - total)}.
              </p>
            )}
            {isOpen === false && (
              <p className="mb-3 text-xs text-muted-foreground">
                A loja está fechada agora. Seu pedido será respondido quando ela abrir.
              </p>
            )}
            {canSend ? (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-13 w-full items-center justify-center rounded-full bg-whatsapp font-semibold text-whatsapp-foreground transition-opacity hover:opacity-90"
              >
                Enviar pedido pelo WhatsApp
              </a>
            ) : (
              <button
                type="button"
                disabled
                className="h-13 w-full rounded-full bg-whatsapp font-semibold text-whatsapp-foreground opacity-50"
              >
                Enviar pedido pelo WhatsApp
              </button>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
