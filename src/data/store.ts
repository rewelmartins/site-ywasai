// Store facts captured from the original MenuDino page. Edit here to change them site-wide.
export const store = {
  name: "Ywasaí Açaíteria",
  segment: "Loja de Açaí",
  phone: "(11) 99278-3425",
  whatsapp: "5511992783425",
  address: "Rua Anita Malfatti (Jd Portinari), 190 - Casa 1 - Casa Grande, Diadema - SP, 09961-690",
  deliveryFee: "R$ 3-9",
  deliveryTime: "20-40min",
  minOrder: 20,
  // Category the "Monte o seu" shortcuts jump to.
  buildYourOwnCategory: "Ywasaí, do seu jeito.",
  payments: ["Dinheiro", "Cartão de Débito", "Pix"],
  // Index 0 = domingo. Times are in the store's local time (America/Sao_Paulo).
  hours: [
    { day: "DOM", open: "15:00", close: "20:00" },
    { day: "SEG", open: "19:00", close: "21:00" },
    { day: "TER", open: "14:30", close: "21:00" },
    { day: "QUA", open: "14:30", close: "20:00" },
    { day: "QUI", open: "12:30", close: "20:00" },
    { day: "SEX", open: "12:30", close: "20:00" },
    { day: "SÁB", open: "12:30", close: "21:00" },
  ],
} as const;
