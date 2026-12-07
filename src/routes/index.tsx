import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Bike,
  CircleDollarSign,
  Clock,
  CreditCard,
  CupSoda,
  Grape,
  MapPin,
  MessageCircle,
  Pause,
  Phone,
  Play,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { CartSheet } from "@/components/menu/CartSheet";
import { ProductDialog } from "@/components/menu/ProductDialog";
import { categories, type Item } from "@/data/menu";
import { store } from "@/data/store";
import { useCart } from "@/hooks/use-cart";
import { imageUrl } from "@/lib/images";
import { cartTotal, formatBRL, isOpenAt, type CartLine } from "@/lib/order";

const title = "Ywasaí Açaíteria - Cardápio e pedidos em Diadema";
const description =
  "Cardápio da Ywasaí Açaíteria em Diadema: açaí na garrafa, copos fit, gourmet e monte do seu jeito. Peça pelo WhatsApp.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const buildCategory = categories.find((c) => c.name === store.buildYourOwnCategory);
const buildHref = buildCategory ? `#c-${buildCategory.id}` : "#cardapio";

const chip =
  "flex items-center gap-1.5 rounded-full border border-border bg-foreground/10 px-3 py-1.5 text-xs backdrop-blur-sm";

function Index() {
  const cart = useCart();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Item | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [active, setActive] = useState("inicio");
  // Clock- and device-dependent values are only known after the page loads in the browser.
  const [now, setNow] = useState<Date | null>(null);
  const [motionOk, setMotionOk] = useState(false);
  const [playing, setPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    setNow(new Date());
    setMotionOk(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const timer = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const isOpen = now ? isOpenAt(now) : null;
  const today = now ? new Date(now.getTime() - 3 * 60 * 60 * 1000).getUTCDay() : null;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return categories;
    return categories
      .map((c) => ({
        ...c,
        items: c.items.filter((i) => `${i.name} ${i.description}`.toLowerCase().includes(q)),
      }))
      .filter((c) => c.items.length > 0);
  }, [query]);

  // Highlights the section being read in the category pills and the bottom bar.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-25% 0px -65% 0px" },
    );
    document.querySelectorAll("[data-spy]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [visible]);

  const toggleVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play();
      setPlaying(true);
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  const addToCart = (line: CartLine) => {
    cart.add(line);
    toast.success("Adicionado ao carrinho");
  };

  const count = cart.lines.reduce((acc, l) => acc + l.qty, 0);
  const logo = imageUrl("logo-ywasai");
  const poster = imageUrl("capa-video");
  const video = imageUrl("acai-inicio");
  const inBuild = buildCategory !== undefined && active === `c-${buildCategory.id}`;
  const navTab = active === "inicio" ? "inicio" : inBuild ? "monte" : "cardapio";

  const navItem = (on: boolean) =>
    `flex flex-1 flex-col items-center gap-0.5 rounded-3xl py-2 text-[11px] font-medium transition-colors ${on ? "bg-primary/35 text-foreground" : "text-muted-foreground hover:text-foreground"}`;

  return (
    <div className="min-h-screen bg-background pb-32">
      <section
        id="inicio"
        data-spy
        className="relative isolate flex min-h-[92svh] flex-col overflow-hidden lg:mx-auto lg:grid lg:min-h-0 lg:max-w-6xl lg:grid-cols-2 lg:items-center lg:gap-12 lg:overflow-visible lg:px-6 lg:py-10"
      >
        <div className="absolute inset-0 -z-10 lg:relative lg:z-0 lg:order-2 lg:aspect-[4/5] lg:w-full lg:max-w-[460px] lg:justify-self-end lg:overflow-hidden lg:rounded-[2rem] lg:border lg:border-border lg:shadow-primary">
          {poster && (
            <img
              src={poster}
              alt=""
              fetchPriority="high"
              width={540}
              height={960}
              className="absolute inset-0 size-full object-cover"
            />
          )}
          {video && motionOk && (
            <video
              ref={videoRef}
              src={video}
              poster={poster}
              autoPlay
              muted
              loop
              playsInline
              className="absolute inset-0 size-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-linear-to-b from-background/80 via-background/0 via-40% to-background lg:hidden" />
          {video && motionOk && (
            <button
              type="button"
              onClick={toggleVideo}
              aria-label={playing ? "Pausar vídeo" : "Reproduzir vídeo"}
              className="absolute top-4 right-4 flex size-10 items-center justify-center rounded-full border border-border bg-background/50 backdrop-blur-sm"
            >
              {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
            </button>
          )}
        </div>

        <div className="flex flex-col items-center gap-1 pt-5 lg:hidden">
          {logo && (
            <img
              src={logo}
              alt=""
              width={52}
              height={62}
              className="h-[62px] w-[52px] rounded-2xl object-cover shadow-primary"
            />
          )}
          <p className="font-serif text-2xl font-bold tracking-wide">Ywasaí</p>
          <p className="text-[10px] tracking-[0.45em] text-gold uppercase">Açaí</p>
        </div>

        <div className="mt-auto px-5 pb-8 lg:mt-0 lg:px-0 lg:pb-0">
          <div className="mb-10 hidden items-center gap-3 lg:flex">
            {logo && (
              <img
                src={logo}
                alt=""
                width={52}
                height={62}
                className="h-[62px] w-[52px] rounded-2xl object-cover shadow-primary"
              />
            )}
            <div>
              <p className="font-serif text-2xl font-bold tracking-wide">Ywasaí</p>
              <p className="text-[10px] tracking-[0.45em] text-gold uppercase">Açaí</p>
            </div>
          </div>

          <p className="animate-rise text-[11px] tracking-[0.3em] text-gold uppercase">
            {store.name}
          </p>
          <h1 className="animate-rise mt-1 text-[2.4rem] leading-[1.1] font-bold [animation-delay:0.1s] lg:text-6xl">
            Açaí cremoso,
            <br />
            do seu jeito
          </h1>
          <p className="animate-rise mt-2 max-w-md text-sm text-foreground/85 [animation-delay:0.2s] lg:text-base">
            Escolha do cardápio ou monte o seu com até 9 complementos.
          </p>

          <div className="animate-rise mt-4 flex flex-wrap gap-2.5 [animation-delay:0.3s]">
            <a
              href="#cardapio"
              className="rounded-full bg-gradient-lime px-6 py-3 text-sm font-semibold text-lime-foreground shadow-lime transition-transform active:scale-[0.97]"
            >
              Ver cardápio
            </a>
            <a
              href={buildHref}
              className="rounded-full border border-foreground/25 bg-foreground/10 px-6 py-3 text-sm font-semibold backdrop-blur-md transition-transform active:scale-[0.97]"
            >
              Monte o seu
            </a>
          </div>

          <ul className="animate-rise mt-4 flex flex-wrap gap-2 [animation-delay:0.4s]">
            {isOpen !== null && (
              <li className={`${chip} font-semibold ${isOpen ? "text-open" : "text-closed"}`}>
                <span className="size-1.5 rounded-full bg-current" />
                {isOpen ? "Aberto agora" : "Fechado"}
              </li>
            )}
            <li className={chip}>
              <Bike className="size-3.5" /> Entrega {store.deliveryFee}
            </li>
            <li className={chip}>
              <Clock className="size-3.5" /> {store.deliveryTime}
            </li>
            <li className={chip}>
              <CircleDollarSign className="size-3.5" /> Mín. {formatBRL(store.minOrder)}
            </li>
            <li className={chip}>
              <MessageCircle className="size-3.5" /> Pedido no WhatsApp
            </li>
          </ul>
        </div>
      </section>

      <div id="cardapio" className="mx-auto max-w-6xl scroll-mt-4 px-4 pt-8 lg:px-6">
        <h2 className="text-3xl font-bold">Cardápio</h2>
        <p className="mt-1 text-sm text-muted-foreground">Açaí cremoso, do jeito Ywasaí</p>
        <label className="mt-4 flex h-12 items-center gap-2.5 rounded-full border border-border bg-field px-4 sm:max-w-sm">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <span className="sr-only">Buscar no cardápio</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar no cardápio"
            className="min-w-0 flex-1 bg-transparent text-sm outline-hidden placeholder:text-muted-foreground"
          />
        </label>
      </div>

      <nav
        aria-label="Categorias"
        className="sticky top-0 z-30 mt-4 bg-background/90 backdrop-blur-md"
      >
        <ul className="no-scrollbar mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-2.5 lg:px-6">
          {visible.map((c) => (
            <li key={c.id} className="shrink-0">
              <a
                href={`#c-${c.id}`}
                aria-current={active === `c-${c.id}` ? "true" : undefined}
                className={`block rounded-full border px-4 py-2 text-[13px] font-medium whitespace-nowrap transition-colors ${active === `c-${c.id}` ? "border-transparent bg-gradient-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:text-foreground"}`}
              >
                {c.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <main className="mx-auto max-w-6xl px-4 lg:px-6">
        {visible.length === 0 && (
          <p className="py-16 text-center text-muted-foreground">
            Nenhum produto encontrado para "{query}".
          </p>
        )}
        {visible.map((c) => (
          <section key={c.id} id={`c-${c.id}`} data-spy className="scroll-mt-16 pt-7">
            <h2 className="flex items-center gap-3 text-xl font-semibold text-gold after:h-px after:flex-1 after:bg-linear-to-r after:from-border after:to-transparent">
              {c.name}
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-4">
              {c.items.map((item) => {
                const photo = imageUrl(item.id);
                return (
                  <li key={item.id} className="flex">
                    <button
                      type="button"
                      onClick={() => setSelected(item)}
                      className="group flex w-full flex-col rounded-3xl border border-border bg-gradient-card p-2 pb-3 text-left shadow-lg transition-colors hover:border-primary-glow/60"
                    >
                      <div className="flex aspect-square items-center justify-center overflow-hidden rounded-2xl bg-secondary">
                        {photo ? (
                          <img
                            src={photo}
                            alt=""
                            loading="lazy"
                            width={300}
                            height={300}
                            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <Grape className="size-10 text-muted-foreground" />
                        )}
                      </div>
                      <h3 className="mt-2.5 px-1 text-[17px] leading-snug font-semibold">
                        {item.name}
                      </h3>
                      <p className="mt-1 line-clamp-3 flex-1 px-1 text-[11.5px] leading-snug text-muted-foreground">
                        {item.description}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2 px-1">
                        <span className="text-base font-semibold text-lime">
                          {formatBRL(item.price)}
                        </span>
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-primary">
                          <Plus className="size-5" />
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </main>

      <section id="loja" className="mx-auto max-w-6xl scroll-mt-16 px-4 pt-12 lg:px-6">
        <h2 className="text-3xl font-bold">A loja</h2>
        <p className="mt-1 text-sm text-muted-foreground">Delivery e retirada em Diadema</p>
        <div className="mt-4 grid gap-3 md:grid-cols-3 lg:gap-4">
          <div className="rounded-3xl border border-border bg-card p-5 text-sm">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-gold">
              <Clock className="size-4" /> Horários
            </h3>
            <ul className="mt-3 space-y-1">
              {store.hours.map((h, index) => (
                <li
                  key={h.day}
                  className={`flex justify-between rounded-full px-3 py-1 ${index === today ? "bg-primary/35 font-semibold" : "text-muted-foreground"}`}
                >
                  <span>{h.day}</span>
                  <span>
                    {h.open} às {h.close}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-border bg-card p-5 text-sm">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-gold">
              <MapPin className="size-4" /> Onde estamos
            </h3>
            <p className="mt-3 text-muted-foreground">{store.address}</p>
            <a
              href={`https://wa.me/${store.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-whatsapp px-4 py-2.5 font-semibold text-whatsapp-foreground"
            >
              <Phone className="size-4" /> {store.phone}
            </a>
          </div>
          <div className="rounded-3xl border border-border bg-card p-5 text-sm">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-gold">
              <CreditCard className="size-4" /> Pagamento e entrega
            </h3>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              <li>Na entrega: {store.payments.join(", ")}</li>
              <li>Taxa de entrega: {store.deliveryFee}</li>
              <li>Tempo médio: {store.deliveryTime}</li>
              <li>Pedido mínimo: {formatBRL(store.minOrder)}</li>
            </ul>
          </div>
        </div>
        <p className="mt-8 text-center text-xs text-muted-foreground">
          © {store.name} · {store.segment}
        </p>
      </section>

      <div className="safe-bottom fixed inset-x-0 bottom-0 z-40 px-3.5">
        <div className="mx-auto flex max-w-md flex-col gap-2">
          {count > 0 && (
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="mx-2 flex items-center justify-between gap-3 rounded-3xl bg-gradient-lime px-5 py-3.5 text-sm font-semibold text-lime-foreground shadow-2xl"
            >
              <span className="flex items-center gap-2">
                <ShoppingBag className="size-4" />
                {count} {count > 1 ? "itens" : "item"}
              </span>
              <span>{formatBRL(cartTotal(cart.lines))} · Ver carrinho →</span>
            </button>
          )}
          <nav
            aria-label="Navegação"
            className="flex rounded-[1.9rem] border border-border bg-card/90 p-1.5 shadow-2xl backdrop-blur-lg"
          >
            <a href="#inicio" className={navItem(navTab === "inicio")}>
              <Sparkles className="size-5" />
              Início
            </a>
            <a href="#cardapio" className={navItem(navTab === "cardapio")}>
              <Grape className="size-5" />
              Cardápio
            </a>
            <a href={buildHref} className={navItem(navTab === "monte")}>
              <CupSoda className="size-5" />
              Monte o seu
            </a>
            <button type="button" onClick={() => setCartOpen(true)} className={navItem(cartOpen)}>
              <span className="relative">
                <ShoppingBag className="size-5" />
                {count > 0 && (
                  <span className="absolute -top-1.5 -right-3 rounded-full bg-lime px-1.5 text-[10px] font-semibold text-lime-foreground">
                    {count}
                  </span>
                )}
              </span>
              Carrinho
            </button>
          </nav>
        </div>
      </div>

      <ProductDialog item={selected} onClose={() => setSelected(null)} onAdd={addToCart} />
      <CartSheet
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        lines={cart.lines}
        setQty={cart.setQty}
        isOpen={isOpen}
      />
    </div>
  );
}
