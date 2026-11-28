"use client";

import Link from "next/link";
import { useState } from "react";
import { SALON, formatMinutes, formatPrice, lowestPrice } from "@/lib/salon";

/* Homepage menu: one numbered row per category, tap to see its services */
export function MenuPreview() {
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const toggle = (i: number) => setOpen((s) => {
    const n = new Set(s);
    if (n.has(i)) n.delete(i); else n.add(i);
    return n;
  });

  return (
    <div className="menu">
      {SALON.menu.map((cat, i) => {
        const isOpen = open.has(i);
        return (
          <div key={cat.id} className={"row" + (isOpen ? " open" : "")}>
            <button className="row-btn" type="button" aria-expanded={isOpen} aria-controls={"cat-" + cat.id} onClick={() => toggle(i)}>
              <span className="num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{cat.name}</h3>
              <p>{cat.blurb}</p>
              <span className="from">From ${lowestPrice(cat)}<span className="arrow">→</span></span>
            </button>
            <div className="items" id={"cat-" + cat.id} hidden={!isOpen}>
              {cat.items.map((it) => (
                <div key={it.name} className="item">
                  <b>{it.name}</b><span className="dur">{formatMinutes(it.min)}</span><span className="price">{formatPrice(it)}</span>
                </div>
              ))}
              <Link className="item more" href={"/services#" + cat.id}>See full details on the services page →</Link>
            </div>
          </div>
        );
      })}
    </div>
  );
}
