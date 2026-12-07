// Maps an image or video name (item id, "logo-ywasai", "capa-video", "acai-inicio") to its file in public/imagens.
const files: Record<string, string> = {
  "01667576": "01667576.webp",
  "069f3e98": "069f3e98.webp",
  "0b113054": "0b113054.webp",
  "18fb1b3f": "18fb1b3f.webp",
  "1dc8fa15": "1dc8fa15.webp",
  "1e0b5b78": "1e0b5b78.webp",
  "2c878bb6": "2c878bb6.webp",
  "3cd7cc95": "3cd7cc95.webp",
  "3fac6b3d": "3fac6b3d.webp",
  "409b437c": "409b437c.webp",
  "41113115": "41113115.webp",
  "594b3b61": "594b3b61.webp",
  "5b52fff9": "5b52fff9.webp",
  "627f88c8": "627f88c8.webp",
  "752b0047": "752b0047.webp",
  "7ae6687c": "7ae6687c.webp",
  "81ddf66b": "81ddf66b.webp",
  "8789adc8": "8789adc8.webp",
  "960ca206": "960ca206.webp",
  "99331686": "99331686.webp",
  "99b4c5b6": "99b4c5b6.webp",
  "a306777e": "a306777e.webp",
  "a64a8858": "a64a8858.webp",
  "a64a8d0a": "a64a8d0a.webp",
  "a6f5a5af": "a6f5a5af.webp",
  "acai-inicio": "acai-inicio.mp4",
  "b3ccda85": "b3ccda85.webp",
  "b9697e20": "b9697e20.webp",
  "bfb9f886": "bfb9f886.webp",
  "capa-video": "capa-video.jpg",
  "d033a9b9": "d033a9b9.webp",
  "de986884": "de986884.webp",
  "f0db2b63": "f0db2b63.webp",
  "logo-ywasai": "logo-ywasai.jpg"
};

export function imageUrl(name: string): string | undefined {
  const file = files[name];
  return file ? `/imagens/${file}` : undefined;
}
