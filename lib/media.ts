/* =====================================================================
   SITE PHOTOS AND VIDEO
   Each slot on the site has a shot code from the "Shot list" sheet in the
   Google Drive folder (H1 = homepage hero, G01 = first gallery set, T1 = Linh…).
   To add or replace one, name the original by its code (G01.jpg, H2.mp4)
   and run:  node scripts/media.mjs <folder-with-originals>
   A slot with no file keeps its drawn placeholder, so nothing breaks.
   ===================================================================== */
import manifest from "./media-manifest.json";

export type MediaId =
  | "H1" | "H2" | "H3" | "H4" | "H5"
  | "G01" | "G02" | "G03" | "G04" | "G05" | "G06" | "G07" | "G08" | "G09" | "G10" | "G11" | "G12" | "G13" | "G14" | "G15" | "G16"
  | "T1" | "T2" | "T3" | "T4" | "A1" | "A2" | "J1" | "J2" | "J3" | "B1" | "B2";

type PhotoFile = { kind: "photo"; w: number; h: number; base: string; widths: number[] };
type VideoFile = { kind: "video"; src: string; poster: string };

/** Alt text read by screen readers and search engines. Edit to match the real photo. */
export const ALT: Record<MediaId, string> = {
  H1: "Inside Pedi N Nails Howard, a bright, calm nail salon in Toronto",
  H2: "A technician painting nails at Pedi N Nails Howard",
  H3: "Manicure stations facing the polish wall",
  H4: "A row of pedicure chairs with clean soaking tubs",
  H5: "Sterilized metal tools laid out on a tray",
  G01: "Milky pink almond nails with hand-painted white flowers and gold beads",
  G02: "Silver chrome stiletto nails with a smoky black fade",
  G03: "Short square gel nails in warm persimmon red",
  G04: "Sage green cat-eye polish on oval nails",
  G05: "Micro French tips on a sheer nude base",
  G06: "Pink-to-white ombré acrylics in a coffin shape",
  G07: "Deep plum nails with tiny gold stars and a matte finish",
  G08: "Deep berry gel pedicure",
  G09: "Lilac Gel-X nails with a glazed shimmer",
  G10: "Teal coffin acrylics with negative-space lines",
  G11: "Gold chrome French tips on short almond nails",
  G12: "Blush pink nails with a double-line French tip",
  G13: "Sheer pink nails with a pressed-flower design",
  G14: "Nude-to-coral ombré on oval nails",
  G15: "Classic glossy red pedicure",
  G16: "Gel pedicure by Tony",
  T1: "Linh, nail art technician",
  T2: "Kim, acrylic technician",
  T3: "Tony, pedicure technician",
  T4: "Mai, Gel-X technician",
  A1: "The front of Pedi N Nails Howard on Howard Street",
  A2: "The front desk at Pedi N Nails Howard",
  J1: "Gel and regular polish side by side",
  J2: "Acrylic, Gel-X and dip nails compared",
  J3: "Almond, square and coffin nail shapes",
  B1: "Pedi N Nails Howard logo",
  B2: "Pedi N Nails Howard",
};

const FILES = manifest as Partial<Record<MediaId, PhotoFile | VideoFile>>;

export type Photo = { src: string; srcSet: string; width: number; height: number; alt: string };

/** The photo for a slot, or null if it hasn't been added yet. */
export function photo(id: MediaId | undefined): Photo | null {
  const f = id ? FILES[id] : undefined;
  if (!f || f.kind !== "photo" || !id) return null;
  const top = f.widths[f.widths.length - 1];
  return {
    src: `${f.base}-${top}.webp`,
    srcSet: f.widths.map((w) => `${f.base}-${w}.webp ${w}w`).join(", "),
    width: f.w, height: f.h, alt: ALT[id],
  };
}

/** The video for a slot, or null. */
export function video(id: MediaId): { src: string; poster: string } | null {
  const f = FILES[id];
  return f && f.kind === "video" ? { src: f.src, poster: f.poster } : null;
}
