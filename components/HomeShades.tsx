"use client";

import Link from "next/link";
import { useState } from "react";
import { SALON, type Shade } from "@/lib/salon";
import { ShadeButton, bookWithShade } from "./ShadeButton";

export function HomeShades() {
  const [picked, setPicked] = useState<Shade | null>(null);
  return (
    <>
      <div className="shades">
        {SALON.shades.slice(0, 8).map((s) => (
          <ShadeButton key={s[0]} shade={s} pressed={picked?.[0] === s[0]} onClick={() => setPicked(s)} />
        ))}
      </div>
      <div className="picked">
        <p>
          {picked
            ? <>Your shade: <b>{picked[0]}</b> · {picked[2].toLowerCase()} finish. Mention it in your booking notes.</>
            : "Tap a shade to choose it."}
        </p>
        <Link className="btn btn-solid" href={bookWithShade(picked)}>Book with this shade</Link>
      </div>
    </>
  );
}
