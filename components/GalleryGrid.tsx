"use client";

import { useState } from "react";
import { photo, type MediaId } from "@/lib/media";
import { Ph } from "./Placeholder";

const FILTERS = [
  ["all", "All"], ["french", "French"], ["chrome", "Chrome"], ["cateye", "Cat-eye"], ["ombre", "Ombré"],
  ["art", "Nail art"], ["acrylic", "Acrylic"], ["gelx", "Gel-X"], ["pedicure", "Pedicures"],
];

// photo: shot code from the "Shot list" sheet. The drawn placeholder shows until that photo is added.
// showOnlyWithPhoto: the slot stays hidden until its photo exists.
const SHOTS: { photo: MediaId; showOnlyWithPhoto?: boolean; tags: string; b1: string; b2: string; ar: string; polish: string; by: string; cap: string }[] = [
  { photo: "G01", tags: "gelx art", b1: "#EADBD0", b2: "#A88B7A", ar: "4 / 5", polish: "#F1D9D3", by: "Gel-X · by Mai", cap: "Milky pink almond with hand-painted white florals and gold beads." },
  { photo: "G02", tags: "chrome acrylic", b1: "#D8D4D2", b2: "#5E5654", ar: "1 / 1", polish: "#C9C9CF", by: "Chrome · by Linh", cap: "Silver chrome stilettos with a smoky black fade." },
  { photo: "G03", tags: "gel", b1: "#F0DCCB", b2: "#C27E62", ar: "3 / 4", polish: "#D2563F", by: "Gel · by Mai", cap: "Short square gel in warm persimmon red." },
  { photo: "G04", tags: "cateye", b1: "#E3E6DA", b2: "#8E9C83", ar: "4 / 5", polish: "#9AAA8C", by: "Cat-eye · by Linh", cap: "Soft sage cat-eye on oval nails." },
  { photo: "G05", tags: "french", b1: "#EFE3D8", b2: "#B49580", ar: "4 / 3", polish: "#F3EAE2", by: "French · by Mai", cap: "Micro French tips on a sheer nude base." },
  { photo: "G06", tags: "ombre acrylic", b1: "#F1E1DA", b2: "#C49A8A", ar: "3 / 4", polish: "#D98A9A", by: "Ombré · by Kim", cap: "Pink-to-white ombré on medium coffin acrylics." },
  { photo: "G07", tags: "art", b1: "#E2DCE3", b2: "#7E6C82", ar: "1 / 1", polish: "#4B2B4F", by: "Nail art · by Linh", cap: "Deep plum with tiny gold stars and a matte top coat." },
  { photo: "G08", tags: "pedicure", b1: "#EDE3D6", b2: "#A99480", ar: "4 / 5", polish: "#8E2344", by: "Pedicure · by Tony", cap: "Deep berry gel pedicure after a hot stone treatment." },
  { photo: "G09", tags: "gelx", b1: "#E8E0EA", b2: "#9C8BA8", ar: "3 / 4", polish: "#B9A2D0", by: "Gel-X · by Mai", cap: "Lilac Gel-X with a soft glazed-donut shimmer." },
  { photo: "G10", tags: "acrylic art", b1: "#E4E9EA", b2: "#6F8C90", ar: "4 / 3", polish: "#2F6F73", by: "Acrylic · by Kim", cap: "Teal coffin set with negative-space lines." },
  { photo: "G11", tags: "chrome french", b1: "#F2E6D6", b2: "#B99A6C", ar: "4 / 5", polish: "#C9A96A", by: "Chrome · by Linh", cap: "Gold chrome French on short almond nails." },
  { photo: "G12", tags: "french acrylic", b1: "#EFE0E2", b2: "#B98890", ar: "1 / 1", polish: "#EDBFC2", by: "French · by Kim", cap: "Blush pink with a double-line French tip." },
  { photo: "G13", tags: "art", b1: "#EADBD0", b2: "#A88B7A", ar: "3 / 4", polish: "#F1D9D3", by: "Nail art · by Linh", cap: "Pressed-flower look with sheer pink and white petals." },
  { photo: "G14", tags: "ombre", b1: "#F0DCCB", b2: "#C27E62", ar: "4 / 5", polish: "#D2563F", by: "Ombré · by Mai", cap: "Nude-to-coral sunset fade on oval nails." },
  { photo: "G15", tags: "pedicure", b1: "#EDE3D6", b2: "#A99480", ar: "4 / 3", polish: "#8E2344", by: "Pedicure · by Tony", cap: "Classic red pedicure, glossy finish." },
  { photo: "G16", showOnlyWithPhoto: true, tags: "pedicure", b1: "#EDE3D6", b2: "#A99480", ar: "4 / 5", polish: "#8E2344", by: "Pedicure · by Tony", cap: "Gel pedicure, finished by Tony." },
];

export function GalleryGrid() {
  const [filter, setFilter] = useState("all");
  return (
    <>
      <div className="chips" role="group" aria-label="Filter by style">
        {FILTERS.map(([f, label]) => (
          <button key={f} type="button" className={"chip-btn" + (filter === f ? " active" : "")} aria-pressed={filter === f} onClick={() => setFilter(f)}>{label}</button>
        ))}
      </div>
      <div className="masonry">
        {SHOTS.filter((s) => !s.showOnlyWithPhoto || photo(s.photo)).map((s) => {
          const p = photo(s.photo);
          return (
          <figure key={s.photo} hidden={filter !== "all" && !s.tags.split(" ").includes(filter)}>
            {/* A real photo keeps its own shape in the masonry grid. */}
            <Ph photo={s.photo} sizes="(max-width: 760px) 50vw, 33vw" b1={s.b1} b2={s.b2} ar={p ? `${p.width} / ${p.height}` : s.ar} hand={{ polish: s.polish }} tag="Your photo" />
            <figcaption><small>{s.by}</small>{s.cap}</figcaption>
          </figure>
          );
        })}
      </div>
    </>
  );
}
