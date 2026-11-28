import type { CSSProperties } from "react";
import type { Shade } from "@/lib/salon";

export function ShadeButton({ shade, pressed, onClick }: { shade: Shade; pressed: boolean; onClick: () => void }) {
  const [name, colour, finish] = shade;
  return (
    <button className="shade" type="button" aria-pressed={pressed} onClick={onClick}>
      <span className="chip" style={{ "--c": colour } as CSSProperties} data-finish={finish.toLowerCase()} />
      <b>{name}</b>
      <span>{finish}</span>
    </button>
  );
}

export const bookWithShade = (s: Shade | null) => (s ? "/book?shade=" + encodeURIComponent(s[0]) : "/book");
