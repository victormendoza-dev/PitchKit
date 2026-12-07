export type Template = {
  id: string;
  name: string;
  channel: "dm" | "email" | "upwork" | "doc";
  when: string;
  body: string;
};

export const templates: Template[] = [
  { id: "open-perf", name: "Apertura — agencia de ads", channel: "dm", when: "Agencia que corre tráfico y se le acumulan las landings.", body: "Hi [name] — saw [post/reference] about the page backlog. I build them in Astro: 72h, tracking wired, GMT-5. Two examples: [link]. First project 35% off. Want the rate card?" },
  { id: "open-web", name: "Apertura — agencia web", channel: "dm", when: "Estudio de diseño sin dev de planta.", body: "Hi [name] — I implement designs in Astro/Tailwind, clean repo, documented, 72h, under your brand. Never touch your client. Two live examples: [link]. Rate card?" },
  { id: "open-content", name: "Apertura — agencia de contenido", channel: "dm", when: "Equipo que publica mucho y automatiza poco.", body: "Hi [name] — I automate the boring parts: scheduled publishing, lead capture to sheet, WhatsApp bots for your brands' clients. 72h, white label, GMT-5. Want a 60s Loom of one running?" },
  { id: "open-scraper", name: "Apertura — scraper directo", channel: "email", when: "Empresa que pide datos de competencia o precios.", body: "Hi [name] — you mentioned needing [competitor/price] data. I ship a scraper to Postgres plus a dashboard in 48h, $299 flat. Sample output: [link]. Want the spec sheet?" },
  { id: "upwork", name: "Propuesta Upwork", channel: "upwork", when: "Brief con alcance claro y cliente con historial.", body: "Hi [name] — did this before: [link, 40s]. I'd deliver [specific deliverable] in [N] days, [concrete detail from brief]. One question: is [ambiguous point] already defined, or do we scope it together?" },
  { id: "follow-1", name: "Seguimiento +3 días", channel: "dm", when: "Sin respuesta al primer mensaje.", body: "Hi [name] — bumping this. Built a [relevant example] since then: [link]. Still useful, or wrong timing?" },
  { id: "follow-2", name: "Seguimiento +7 días", channel: "dm", when: "Segundo silencio.", body: "Hi [name] — last one from me. I'll leave the rate card here: [link]. If a page or a flow ever bottlenecks you, you know where I am." },
  { id: "reactivate", name: "Reactivación +3 semanas", channel: "email", when: "Contacto frío que mostró interés antes.", body: "Hi [name] — you asked about [X] a while back. It's still on my side if it's still on yours. Want me to send the 2-min version?" },
  { id: "obj-price", name: "Objeción — precio", channel: "dm", when: "Dicen que está caro.", body: "Fair. $[X] covers [scope] and 2 revisions — the cheap version usually costs more in rework. I can drop to $[Y] by cutting [specific item]. Which way?" },
  { id: "obj-test", name: "Objeción — prueba gratis", channel: "dm", when: "Piden trabajo sin pago.", body: "Happy to. I'll build [one small piece] free — enough to judge the quality, not the whole thing. If it works for you, we scope the rest at $[X]. Send the assets?" },
  { id: "obj-senior", name: "Objeción — seniority", channel: "email", when: "Dudan por no ser agencia grande.", body: "Understood. You get one dev, not a queue — I answer in [X]h and you talk to the person writing the code. [Example] is the proof. Start with the smallest piece and judge?" },
  { id: "obj-scope", name: "Desvío de alcance", channel: "email", when: "Piden extras a mitad del proyecto.", body: "Doable. That's outside the agreed scope, so it's +$[X] and [N] extra days. Want me to add it to this round or park it for the next one?" },
  { id: "start", name: "Arranque — preguntas", channel: "email", when: "Aceptado el trato, antes de tocar código.", body: "Great. To start today I need: 1) [asset], 2) [access], 3) brand refs, 4) the one action the page must drive. Upfront $[X] to [link] and I begin. Delivery [date]." },
  { id: "deliver", name: "Entrega", channel: "email", when: "Trabajo terminado, previo al pago final.", body: "Ready: [link]. What's included: [3 items]. Two revisions available until [date]. Final $[X] and I hand over the repo and deploy to your domain." },
  { id: "testimonial", name: "Pedir testimonio", channel: "email", when: "Cliente conforme, mismo día de la entrega.", body: "Glad it landed. Two asks, 2 min each: one line I can quote, and permission to use this as a case (no client name). And if you know another agency with the same backlog, an intro helps." }
];
