/* =====================================================================
   SALON DATA: edit this file to change hours, services, prices and shades.
   Every page reads from here, so a change shows up everywhere at once.
   Phone, email, prices and hours are PLACEHOLDERS until confirmed.
   ===================================================================== */

export type Service = { name: string; min: number; price: number; from?: boolean; desc: string };
export type Category = { id: string; name: string; blurb: string; items: Service[] };
export type Shade = [name: string, colour: string, finish: string, family: string];
/** [day name, opens "HH:MM", closes "HH:MM"]; null times = closed. Index 0 = Sunday. */
export type DayHours = [day: string, open: string | null, close: string | null];

export const SALON = {
  name: "Pedi N Nails Howard",
  timezone: "America/Toronto",

  phone: "+14165550142", // PLACEHOLDER: digits only, used for tel: links
  phoneDisplay: "(416) 555-0142", // PLACEHOLDER
  email: "email@example.com", // PLACEHOLDER
  address: ["4 Howard St", "Toronto, ON"],
  mapQuery: "Pedi N Nails Howard, 4 Howard St, Toronto, ON",
  directionsUrl: "https://maps.app.goo.gl/ieH4KUNd1Et7igzw8",
  instagram: "https://www.instagram.com/",
  instagramHandle: "@pedinnailshoward",
  facebook: "https://www.facebook.com/",

  // Homepage hero background. Leave empty to keep the drawn placeholder.
  // heroVideo: a short, silent .mp4 loop in /public. heroImage: shown while the video loads, and on its own if no video.
  heroVideo: "",
  heroImage: "",

  hours: [
    ["Sunday", "10:00", "18:00"],
    ["Monday", "09:30", "19:30"],
    ["Tuesday", "09:30", "19:30"],
    ["Wednesday", "09:30", "19:30"],
    ["Thursday", "09:30", "19:30"],
    ["Friday", "09:30", "19:30"],
    ["Saturday", "09:30", "19:30"],
  ] as DayHours[],

  // Technicians offered on the booking page. "Any" means no preference.
  technicians: [
    { name: "Linh", focus: "Nail art", b1: "#EADBD0", b2: "#A88B7A" },
    { name: "Kim", focus: "Acrylics", b1: "#EDE3D6", b2: "#A99480" },
    { name: "Tony", focus: "Pedicures", b1: "#E3E6DA", b2: "#8E9C83" },
    { name: "Mai", focus: "Gel-X", b1: "#F2E6D6", b2: "#B99A6C" },
  ],

  // id: used in links (/services#id). min: minutes. price: dollars.
  // from: true shows "from $X" because the price depends on length or design.
  menu: [
    { id: "manicures", name: "Manicures",
      blurb: "Shaping, cuticle care and a finish in regular polish, gel or dip.",
      items: [
        { name: "Classic Manicure", min: 30, price: 25, desc: "Shape, cuticle care, a short hand massage and regular polish." },
        { name: "Gel Manicure", min: 45, price: 40, desc: "Glossy gel colour cured under a lamp. Lasts two to three weeks." },
        { name: "Dip Powder Manicure", min: 50, price: 45, desc: "Strong, chip-resistant powder colour on your natural nails." },
        { name: "Polish Change", min: 15, price: 15, desc: "Fresh regular polish on hands. No cuticle work." },
      ] },
    { id: "pedicures", name: "Pedicures",
      blurb: "A warm soak, scrub, massage and polish. Take your time.",
      items: [
        { name: "Classic Pedicure", min: 35, price: 35, desc: "Soak, nail and cuticle care, light scrub and regular polish." },
        { name: "Spa Pedicure", min: 45, price: 45, desc: "Adds a sugar scrub, mask, hot towels and a longer massage." },
        { name: "Deluxe Hot Stone Pedicure", min: 60, price: 55, desc: "Our longest pedicure, with warm stones and paraffin for tired feet." },
        { name: "Gel Pedicure", min: 50, price: 50, desc: "Classic pedicure finished in gel colour that lasts for weeks." },
      ] },
    { id: "enhancements", name: "Enhancements",
      blurb: "Length and strength with Gel-X, acrylic and builder gel.",
      items: [
        { name: "Gel-X Extensions", min: 75, price: 65, from: true, desc: "Soft gel tips for natural-looking length. Price depends on length." },
        { name: "Acrylic Full Set", min: 75, price: 55, from: true, desc: "Classic acrylic extensions in any shape, finished in gel colour." },
        { name: "Acrylic Fill", min: 60, price: 40, from: true, desc: "Fills the regrowth on a set that is two to three weeks old." },
        { name: "Builder Gel Overlay", min: 60, price: 50, from: true, desc: "Strengthens natural nails without adding length." },
      ] },
    { id: "combos", name: "Combos",
      blurb: "Hands and feet together, priced lower than booking each one.",
      items: [
        { name: "Classic Mani + Pedi", min: 60, price: 55, desc: "Classic manicure and classic pedicure in one visit." },
        { name: "Gel Mani + Spa Pedi", min: 90, price: 80, desc: "Gel manicure with the full spa pedicure." },
      ] },
    { id: "nail-art", name: "Nail Art",
      blurb: "From a single accent nail to a full custom set, priced by detail.",
      items: [
        { name: "Simple Art (2 nails)", min: 10, price: 5, from: true, desc: "Dots, lines, a small flower or a single sticker design." },
        { name: "French Tips", min: 15, price: 10, desc: "Classic white, coloured or micro French on any manicure." },
        { name: "Chrome or Cat-eye", min: 10, price: 10, desc: "Mirror chrome powder or a magnetic cat-eye finish." },
        { name: "Custom Design", min: 30, price: 20, from: true, desc: "Bring a photo. We'll quote before we start." },
      ] },
    { id: "add-ons", name: "Add-ons & Removal",
      blurb: "Extras and removals that pair with any service.",
      items: [
        { name: "Gel Removal", min: 15, price: 10, desc: "Gentle soak-off of gel or dip polish." },
        { name: "Acrylic or Gel-X Removal", min: 30, price: 20, desc: "Safe removal of extensions without damaging the natural nail." },
        { name: "Nail Repair", min: 10, price: 5, desc: "Fix one broken or lifted nail." },
        { name: "Paraffin Treatment", min: 10, price: 10, desc: "Warm paraffin wax for dry hands or feet." },
      ] },
    { id: "waxing", name: "Waxing",
      blurb: "Quick, clean facial and body waxing.",
      items: [
        { name: "Eyebrow Wax", min: 15, price: 12, desc: "Shape and clean up the brows." },
        { name: "Lip Wax", min: 10, price: 8, desc: "Upper lip." },
        { name: "Full Face Wax", min: 30, price: 35, desc: "Brows, lip, chin and sides of the face." },
        { name: "Underarm Wax", min: 15, price: 20, desc: "Both underarms." },
      ] },
    { id: "kids", name: "Kids Under 10",
      blurb: "Gentle, quick services for little hands and feet.",
      items: [
        { name: "Kids Manicure", min: 20, price: 15, desc: "Shape and regular polish. Fun colours welcome." },
        { name: "Kids Pedicure", min: 30, price: 25, desc: "Short soak, nail care and polish." },
        { name: "Kids Polish Change", min: 10, price: 12, desc: "Fresh colour on hands or toes." },
      ] },
  ] as Category[],

  // [name, colour, finish, family]. The homepage shows the first 8.
  shadeFamilies: ["Nudes", "Pinks", "Reds", "Browns", "Purples", "Blues & greens", "Metallics", "Darks"],
  shades: [
    ["Bare Silk", "#E9CDBE", "Cream", "Nudes"], ["Oatmeal", "#D8C0A5", "Cream", "Nudes"], ["Rosewater", "#EDBFC2", "Sheer", "Pinks"],
    ["Petal Hour", "#D98A9A", "Cream", "Pinks"], ["Berry Velvet", "#8E2344", "Cream", "Reds"], ["Persimmon", "#D2563F", "Gloss", "Reds"],
    ["Cinnamon Tea", "#8A4B32", "Cream", "Browns"], ["Sage Leaf", "#9AAA8C", "Cat-eye", "Blues & greens"], ["Lagoon", "#2F6F73", "Shimmer", "Blues & greens"],
    ["Night Orchid", "#4B2B4F", "Shimmer", "Purples"], ["Gilded", "#C9A96A", "Chrome", "Metallics"], ["Ink", "#1F1B24", "Cream", "Darks"],
    ["Linen Veil", "#E6D3C3", "Sheer", "Nudes"], ["Toasted Almond", "#C9A587", "Cream", "Nudes"], ["Ballet Slip", "#F2CFD3", "Sheer", "Pinks"],
    ["Peony Blush", "#E79AB0", "Cream", "Pinks"], ["Cherry Lacquer", "#A3152B", "Gloss", "Reds"], ["Coral Reef", "#EE7B62", "Cream", "Reds"],
    ["Mocha Latte", "#8C6A56", "Cream", "Browns"], ["Espresso Bean", "#4A2E25", "Cream", "Browns"], ["Lilac Hour", "#B9A2D0", "Cream", "Purples"],
    ["Plum Wine", "#5E2A4A", "Shimmer", "Purples"], ["Harbour Navy", "#1F2A44", "Cream", "Blues & greens"], ["Olive Grove", "#6B6B3A", "Cream", "Blues & greens"],
    ["Silver Screen", "#C8C9CE", "Chrome", "Metallics"], ["Rose Gold", "#D4A08F", "Chrome", "Metallics"], ["Smoke", "#3B3A3F", "Cat-eye", "Darks"],
  ] as Shade[],
};

export const tel = "tel:" + SALON.phone;
export const mapEmbedUrl = "https://www.google.com/maps?output=embed&q=" + encodeURIComponent(SALON.mapQuery);

export const formatPrice = (it: Pick<Service, "price" | "from">) => (it.from ? "from $" : "$") + it.price;
export function formatMinutes(m: number) {
  const h = Math.floor(m / 60), r = m % 60;
  return h ? h + " h" + (r ? " " + r + " min" : "") : r + " min";
}
export const lowestPrice = (cat: Category) => Math.min(...cat.items.map((it) => it.price));

/** Service key used in localStorage and API calls: "<category id>:<index>". */
export const serviceKey = (catId: string, i: number) => catId + ":" + i;
export function findService(key: string) {
  const [catId, i] = key.split(":");
  const cat = SALON.menu.find((c) => c.id === catId);
  return cat?.items[Number(i)] ?? null;
}

export function toMin(t: string) {
  const [h, m] = t.split(":");
  return Number(h) * 60 + Number(m);
}
export function formatTime(t: string) {
  const m = toMin(t), mm = m % 60, ap = Math.floor(m / 60) >= 12 ? "pm" : "am";
  const h = Math.floor(m / 60) % 12 || 12;
  return h + (mm ? ":" + String(mm).padStart(2, "0") : "") + " " + ap;
}
export const minToTime = (m: number) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");

/** Current weekday (0 = Sunday), minutes since midnight and ISO date in the salon's time zone. */
export function salonNow(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: SALON.timezone, year: "numeric", month: "2-digit", day: "2-digit",
    weekday: "short", hour: "numeric", minute: "numeric", hourCycle: "h23",
  }).formatToParts(now);
  const get = (t: string) => parts.find((x) => x.type === t)?.value ?? "";
  return {
    day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday")),
    mins: (Number(get("hour")) % 24) * 60 + Number(get("minute")),
    date: `${get("year")}-${get("month")}-${get("day")}`,
  };
}

/** "Open now · until 7:30 pm" / "Closed now · opens tomorrow at 9:30 am" */
export function openStatus(day: number, mins: number) {
  const today = SALON.hours[day];
  if (today[1] && today[2] && mins >= toMin(today[1]) && mins < toMin(today[2])) {
    return { text: "Open now · until " + formatTime(today[2]), open: true };
  }
  let next: string | null = null;
  if (today[1] && mins < toMin(today[1])) next = "today at " + formatTime(today[1]);
  else {
    for (let k = 1; k <= 7; k++) {
      const nd = SALON.hours[(day + k) % 7];
      if (nd[1]) { next = (k === 1 ? "tomorrow" : nd[0]) + " at " + formatTime(nd[1]); break; }
    }
  }
  return { text: "Closed now" + (next ? " · opens " + next : ""), open: false };
}

/** Weekday (0 = Sunday) of an ISO date like "2026-11-28", independent of the viewer's time zone. */
export const weekdayOf = (isoDate: string) => new Date(isoDate + "T12:00:00Z").getUTCDay();
export function addDays(isoDate: string, n: number) {
  const d = new Date(isoDate + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const SLOT_STEP = 30;
/** Start times ("HH:MM") on a date where an appointment of `duration` minutes fits before closing. */
export function slotsFor(isoDate: string, duration: number) {
  const [, open, close] = SALON.hours[weekdayOf(isoDate)];
  if (!open || !close) return [];
  const out: string[] = [];
  for (let m = toMin(open); m + Math.max(duration, SLOT_STEP) <= toMin(close); m += SLOT_STEP) out.push(minToTime(m));
  return out;
}

export const BOOKING_DAYS_AHEAD = 60;
export const GIFT_CARD_DESIGNS = ["espresso", "linen", "blush"] as const;
export const GIFT_CARD_OCCASIONS: Record<(typeof GIFT_CARD_DESIGNS)[number], string> = {
  espresso: "For you", linen: "Thank you", blush: "Happy birthday",
};
