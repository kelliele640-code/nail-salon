"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SALON, tel } from "@/lib/salon";
import { Icon } from "./icons";
import { OpenStatus } from "./OpenStatus";

const MAIN = [
  ["/services", "Services"], ["/gallery", "Gallery"], ["/shades", "Shades"],
  ["/journal", "Journal"], ["/about", "About"], ["/contact", "Contact"],
];
const MOBILE = [
  ["/", "Home"], ["/services", "Services & prices"], ["/book", "Book an appointment"], ["/gallery", "Gallery"],
  ["/team", "Our team"], ["/shades", "Shade picker"], ["/gift-cards", "E-Gift Cards"], ["/offers", "Offers & rewards"],
  ["/journal", "Journal"], ["/about", "About"], ["/faq", "FAQ & policies"], ["/contact", "Contact & hours"],
];

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const head = useRef<HTMLElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const [navTop, setNavTop] = useState(0);
  const current = (href: string) => (pathname === href ? ("page" as const) : undefined);

  const toggle = (next: boolean) => {
    if (next && head.current) setNavTop(Math.max(0, head.current.getBoundingClientRect().bottom));
    setOpen(next);
  };

  // Header height, used by sticky bars below the header
  useEffect(() => {
    const set = () => head.current && document.documentElement.style.setProperty("--head-h", head.current.offsetHeight + "px");
    set();
    window.addEventListener("resize", set);
    return () => window.removeEventListener("resize", set);
  }, []);

  // Homepage: header sits see-through over the hero, then turns solid once you scroll.
  // Layout effect, so the class changes in the same frame as the page.
  useLayoutEffect(() => {
    if (!isHome) return;
    document.body.classList.add("has-hero");
    const onScroll = () => setSolid(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.body.classList.remove("has-hero");
      window.removeEventListener("scroll", onScroll);
    };
  }, [isHome]);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    const onResize = () => { if (window.innerWidth > 1020) setOpen(false); };
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      document.body.classList.remove("menu-open");
    };
  }, [open]);

  return (
    <header ref={head} className={"site-head" + (solid ? " solid" : "")}>
      <div className="wrap">
        <Link className="brand" href="/" aria-label="Pedi N Nails Howard, home"><b>PEDI N NAILS</b><span>Howard · Toronto</span></Link>
        <nav className="nav" aria-label="Main">
          {MAIN.map(([href, label]) => <Link key={href} href={href} aria-current={current(href)}>{label}</Link>)}
        </nav>
        <div className="head-actions">
          <Link className="gift" href="/gift-cards" aria-current={current("/gift-cards")}>E-Gift Cards</Link>
          <Link className="btn btn-solid" href="/book">Book now</Link>
          <button ref={btn} className="menu-btn" type="button" aria-expanded={open} aria-controls="mobileNav" onClick={() => toggle(!open)}>
            <Icon name="menu" className="i-open" /><Icon name="close" className="i-close" />
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          </button>
        </div>
      </div>
      <nav
        className="mobile-nav" id="mobileNav" aria-label="Mobile" hidden={!open} style={{ top: navTop }}
        onClick={(e) => { if ((e.target as HTMLElement).closest("a")) setOpen(false); }}
      >
        <div className="wrap">
          <div className="m-links">
            {MOBILE.map(([href, label]) => <Link key={href} href={href} aria-current={current(href)}>{label}</Link>)}
          </div>
          <div className="m-extra">
            <Link className="btn btn-solid" href="/book">Book now</Link>
            <a className="btn btn-line m-call" href={tel}><Icon name="phone" />Call {SALON.phoneDisplay}</a>
            <div className="m-info">
              <p>{SALON.address.join(", ")}</p>
              <OpenStatus as="p" />
            </div>
            <div className="m-social">
              <a href={SALON.instagram} target="_blank" rel="noopener" aria-label="Instagram"><Icon name="instagram" /></a>
              <a href={SALON.facebook} target="_blank" rel="noopener" aria-label="Facebook"><Icon name="facebook" /></a>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
