import type { CSSProperties, ReactNode } from "react";
import { photo as getPhoto, type MediaId } from "@/lib/media";

/**
 * Photo slot (class "ph"). Pass `photo` with a shot code from lib/media.ts.
 * If that photo has been added, it fills the slot; otherwise the grey-beige drawn placeholder shows.
 * `alt` overrides the alt text from lib/media.ts (use "" when the name is already written next to the photo).
 */
export function Ph({ b1, b2, ar, className = "", style, hand, tag, photo, alt, sizes = "(max-width: 760px) 100vw, 50vw", priority, children }: {
  b1?: string; b2?: string; ar?: string; className?: string; style?: CSSProperties;
  hand?: Record<string, string | undefined>; tag?: string; photo?: MediaId; alt?: string; sizes?: string; priority?: boolean; children?: ReactNode;
}) {
  const vars = { ...(b1 && { "--b1": b1 }), ...(b2 && { "--b2": b2 }), ...(ar && { "--ar": ar }), ...style } as CSSProperties;
  const p = getPhoto(photo);
  if (p) {
    return (
      <div className={("ph has-photo " + className).trim()} style={vars}>
        {/* Plain <img>: files are pre-sized WebP made by scripts/media.mjs, so no image server is needed on Cloudflare. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={p.src} srcSet={p.srcSet} sizes={sizes} width={p.width} height={p.height} alt={alt ?? p.alt}
          loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} decoding="async" />
        {children}
      </div>
    );
  }
  return (
    <div className={("ph " + className).trim()} style={vars} aria-hidden="true">
      {hand && <Hand {...hand} />}
      {tag && <span className="tag">{tag}</span>}
      {children}
    </div>
  );
}

/** The drawn hand with four nails. Props are CSS variables without "--", e.g. { polish: "#D98A9A", x: "24%" }. */
export function Hand(vars: Record<string, string | undefined>) {
  const style = Object.fromEntries(Object.entries(vars).filter(([, v]) => v).map(([k, v]) => ["--" + k, v])) as CSSProperties;
  return <div className="hand" style={style}><i /><i /><i /><i /></div>;
}
