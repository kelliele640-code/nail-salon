"use client";

import { useState } from "react";
import { Ph } from "./Placeholder";

const FILTERS = [
  ["all", "All"], ["french", "French"], ["chrome", "Chrome"], ["cateye", "Cat-eye"], ["ombre", "Ombré"],
  ["art", "Nail art"], ["acrylic", "Acrylic"], ["gelx", "Gel-X"], ["pedicure", "Pedicures"],
];

const SHOTS: { tags: string; b1: string; b2: string; ar: string; polish: string; by: string; cap: string }[] = [
  { tags: "gelx art", b1: "#EADBD0", b2: "#A88B7A", ar: "4 / 5", polish: "#F1D9D3", by: "Gel-X · by Mai", cap: "Milky pink almond with hand-painted white florals and gold beads." },
  { tags: "chrome acrylic", b1: "#D8D4D2", b2: "#5E5654", ar: "1 / 1", polish: "#C9C9CF", by: "Chrome · by Linh", cap: "Silver chrome stilettos with a smoky black fade." },
  { tags: "gel", b1: "#F0DCCB", b2: "#C27E62", ar: "3 / 4", polish: "#D2563F", by: "Gel · by Mai", cap: "Short square gel in warm persimmon red." },
  { tags: "cateye", b1: "#E3E6DA", b2: "#8E9C83", ar: "4 / 5", polish: "#9AAA8C", by: "Cat-eye · by Linh", cap: "Soft sage cat-eye on oval nails." },
  { tags: "french", b1: "#EFE3D8", b2: "#B49580", ar: "4 / 3", polish: "#F3EAE2", by: "French · by Mai", cap: "Micro French tips on a sheer nude base." },
  { tags: "ombre acrylic", b1: "#F1E1DA", b2: "#C49A8A", ar: "3 / 4", polish: "#D98A9A", by: "Ombré · by Kim", cap: "Pink-to-white ombré on medium coffin acrylics." },
  { tags: "art", b1: "#E2DCE3", b2: "#7E6C82", ar: "1 / 1", polish: "#4B2B4F", by: "Nail art · by Linh", cap: "Deep plum with tiny gold stars and a matte top coat." },
  { tags: "pedicure", b1: "#EDE3D6", b2: "#A99480", ar: "4 / 5", polish: "#8E2344", by: "Pedicure · by Tony", cap: "Deep berry gel pedicure after a hot stone treatment." },
  { tags: "gelx", b1: "#E8E0EA", b2: "#9C8BA8", ar: "3 / 4", polish: "#B9A2D0", by: "Gel-X · by Mai", cap: "Lilac Gel-X with a soft glazed-donut shimmer." },
  { tags: "acrylic art", b1: "#E4E9EA", b2: "#6F8C90", ar: "4 / 3", polish: "#2F6F73", by: "Acrylic · by Kim", cap: "Teal coffin set with negative-space lines." },
  { tags: "chrome french", b1: "#F2E6D6", b2: "#B99A6C", ar: "4 / 5", polish: "#C9A96A", by: "Chrome · by Linh", cap: "Gold chrome French on short almond nails." },
  { tags: "french acrylic", b1: "#EFE0E2", b2: "#B98890", ar: "1 / 1", polish: "#EDBFC2", by: "French · by Kim", cap: "Blush pink with a double-line French tip." },
  { tags: "art", b1: "#EADBD0", b2: "#A88B7A", ar: "3 / 4", polish: "#F1D9D3", by: "Nail art · by Linh", cap: "Pressed-flower look with sheer pink and white petals." },
  { tags: "ombre", b1: "#F0DCCB", b2: "#C27E62", ar: "4 / 5", polish: "#D2563F", by: "Ombré · by Mai", cap: "Nude-to-coral sunset fade on oval nails." },
  { tags: "pedicure", b1: "#EDE3D6", b2: "#A99480", ar: "4 / 3", polish: "#8E2344", by: "Pedicure · by Tony", cap: "Classic red pedicure, glossy finish." },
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
        {SHOTS.map((s) => (
          <figure key={s.cap} hidden={filter !== "all" && !s.tags.split(" ").includes(filter)}>
            <Ph b1={s.b1} b2={s.b2} ar={s.ar} hand={{ polish: s.polish }} tag="Your photo" />
            <figcaption><small>{s.by}</small>{s.cap}</figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
