"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { SALON } from "@/lib/salon";

const noop = () => () => {};

export function Footer() {
  // Read the year in the browser; the prerendered shell uses the build year.
  const year = useSyncExternalStore(noop, () => new Date().getFullYear(), () => 2026);
  return (
    <footer>
      <div className="wrap">
        <div className="foot-top">
          <div style={{ display: "grid", gap: 14, alignContent: "start" }}>
            <Link className="brand" href="/"><b>PEDI N NAILS</b><span>Howard · Toronto</span></Link>
            <p style={{ maxWidth: "34ch" }}>Manicures, pedicures, enhancements and nail art in a calm, clean studio.</p>
          </div>
          <div><h4>Visit</h4><ul>{SALON.address.map((l) => <li key={l}>{l}</li>)}<li>{SALON.phoneDisplay}</li><li><Link href="/contact">Hours &amp; directions</Link></li></ul></div>
          <div><h4>Explore</h4><ul><li><Link href="/services">Services &amp; prices</Link></li><li><Link href="/gallery">Gallery</Link></li><li><Link href="/team">Our team</Link></li><li><Link href="/shades">Shade picker</Link></li><li><Link href="/journal">Journal</Link></li></ul></div>
          <div><h4>More</h4><ul><li><Link href="/book">Book online</Link></li><li><Link href="/gift-cards">E-Gift Cards</Link></li><li><Link href="/offers">Offers &amp; rewards</Link></li><li><Link href="/faq">FAQ &amp; policies</Link></li><li><Link href="/about">About us</Link></li></ul></div>
        </div>
        <div className="foot-bottom"><span>© <span>{year}</span> Pedi N Nails Howard</span><Link href="/privacy">Privacy policy</Link></div>
      </div>
    </footer>
  );
}
