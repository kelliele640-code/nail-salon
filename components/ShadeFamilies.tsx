"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { useState } from "react";
import { SALON, type Shade } from "@/lib/salon";
import { ShadeButton, bookWithShade } from "./ShadeButton";

/* Shade picker page: every shade, grouped by colour family, with a preview card. */
export function ShadeFamilies() {
  const [family, setFamily] = useState("all");
  const [selected, setSelected] = useState<Shade>(() => SALON.shades.find((s) => s[0] === "Petal Hour")!);

  return (
    <>
      <div className="chips sticky-chips" role="group" aria-label="Filter by colour family">
        {["all", ...SALON.shadeFamilies].map((f) => (
          <button key={f} type="button" className={"chip-btn" + (family === f ? " active" : "")} aria-pressed={family === f} onClick={() => setFamily(f)}>
            {f === "all" ? "All" : f}
          </button>
        ))}
      </div>
      <div className="shades-page">
        <div>
          {SALON.shadeFamilies.map((fam) => {
            const list = SALON.shades.filter((s) => s[3] === fam);
            if (!list.length) return null;
            return (
              <section key={fam} className="shade-family" hidden={family !== "all" && family !== fam}>
                <div className="fam-head">
                  <h2>{fam}</h2>
                  <span className="tag-pill">{list.length + (list.length === 1 ? " shade" : " shades")}</span>
                </div>
                <div className="shades">
                  {list.map((s) => <ShadeButton key={s[0]} shade={s} pressed={selected[0] === s[0]} onClick={() => setSelected(s)} />)}
                </div>
              </section>
            );
          })}
        </div>
        <aside className="panel preview-card" aria-live="polite">
          <p className="label">Selected shade</p>
          <div className="big-chip" style={{ "--c": selected[1] } as CSSProperties} data-finish={selected[2].toLowerCase()} />
          <h3>{selected[0]}</h3>
          <p>{selected[2]} finish · {selected[3]}</p>
          <p style={{ fontSize: ".92rem" }}>Add the shade name to your booking notes, or show this screen at the salon.</p>
          <Link className="btn btn-solid" href={bookWithShade(selected)}>Book with this shade</Link>
          <div className="finish-key">
            {["Cream", "Sheer", "Gloss", "Shimmer", "Chrome", "Cat-eye"].map((f) => <span key={f} className="tag-pill">{f}</span>)}
          </div>
        </aside>
      </div>
    </>
  );
}
