"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SALON, tel } from "@/lib/salon";
import { Icon } from "./icons";

/* Mobile bottom bar: big Book now, small Call. Hidden while the hero, the Visit section or the footer is on screen,
   since they have their own buttons. */
export function ActionBar() {
  const pathname = usePathname();
  const [tucked, setTucked] = useState(false);

  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? seen.add(en.target) : seen.delete(en.target)));
      setTucked(seen.size > 0);
    }, { rootMargin: "0px 0px -15% 0px" });
    // Visited pages stay mounted but hidden; observing their sections is harmless since they never intersect.
    document.querySelectorAll(".hero, footer, #visit").forEach((t) => io.observe(t));
    return () => { io.disconnect(); setTucked(false); };
  }, [pathname]);

  return (
    <div className={"action-bar" + (tucked ? " tucked" : "")}>
      <a className="btn btn-line bar-call" href={tel} aria-label={"Call " + SALON.phoneDisplay}><Icon name="phone" /><span>Call</span></a>
      <Link className="btn btn-solid" href="/book">Book now</Link>
    </div>
  );
}
