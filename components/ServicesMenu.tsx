"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SALON, findService, formatMinutes, formatPrice, lowestPrice, serviceKey } from "@/lib/salon";
import { setVisit, useVisit } from "@/lib/visit";

/* Services page: full menu, category jump bar, and the "plan your visit" total. */
export function ServicesMenu() {
  const picked = useVisit();
  const jump = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const togglePick = (k: string) => setVisit(picked.includes(k) ? picked.filter((x) => x !== k) : [...picked, k]);
  const items = picked.map(findService).filter((it) => it !== null);
  const mins = items.reduce((s, it) => s + it.min, 0);
  const price = items.reduce((s, it) => s + it.price, 0);
  const anyFrom = items.some((it) => it.from);

  useEffect(() => {
    document.body.classList.toggle("has-visit", items.length > 0);
    return () => document.body.classList.remove("has-visit");
  }, [items.length]);

  // Highlight the category in view
  useEffect(() => {
    const onScroll = () => {
      const offset = (parseInt(getComputedStyle(document.documentElement).getPropertyValue("--head-h"), 10) || 73) + 90;
      let current = 0;
      SALON.menu.forEach((cat, i) => {
        const s = document.getElementById(cat.id);
        if (s && s.getBoundingClientRect().top - offset <= 0) current = i;
      });
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const bar = jump.current, a = bar?.children[active] as HTMLElement | undefined;
    if (bar && a && bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" });
  }, [active]);

  return (
    <>
      <nav className="jump" aria-label="Service categories">
        <div className="wrap" ref={jump}>
          {SALON.menu.map((cat, i) => <a key={cat.id} href={"#" + cat.id} className={i === active ? "active" : undefined}>{cat.name}</a>)}
        </div>
      </nav>

      <div className="wrap">
        {SALON.menu.map((cat, ci) => (
          <section key={cat.id} className="cat" id={cat.id} aria-labelledby={cat.id + "-h"}>
            <div className="cat-intro">
              <span className="num">{String(ci + 1).padStart(2, "0")}</span>
              <h2 id={cat.id + "-h"}>{cat.name}</h2>
              <p>{cat.blurb}</p>
              <span className="low">From ${lowestPrice(cat)}</span>
            </div>
            <div className="svcs">
              {cat.items.map((it, i) => {
                const k = serviceKey(cat.id, i), on = picked.includes(k);
                return (
                  <div key={k} className="svc">
                    <h3>{it.name}</h3>
                    <div className="meta"><span className="price">{formatPrice(it)}</span><span className="dur">{formatMinutes(it.min)}</span></div>
                    <p>{it.desc}</p>
                    <button className="add" type="button" aria-label={"Add " + it.name + " to your visit"} aria-pressed={on} onClick={() => togglePick(k)}>
                      {on ? "Added ✓" : "+ Add"}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <div className="visit-bar" hidden={items.length === 0} aria-live="polite">
        <div className="inner">
          <div className="sum">
            <b>{`Your visit: ${items.length} ${items.length === 1 ? "service" : "services"} · about ${formatMinutes(mins)} · ${anyFrom ? "from $" : "$"}${price}`}</b>
            <span>{items.map((it) => it.name).join(", ")}</span>
          </div>
          <button type="button" className="clear" onClick={() => setVisit([])}>Clear</button>
          <Link className="btn btn-light" href="/book">Book these</Link>
        </div>
      </div>
    </>
  );
}
