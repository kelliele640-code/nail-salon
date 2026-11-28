import type { CSSProperties, ReactNode } from "react";

/** Grey-beige photo placeholder (class "ph"). Replace with <img> / next/image once real photos exist. */
export function Ph({ b1, b2, ar, className = "", style, hand, tag, children }: {
  b1?: string; b2?: string; ar?: string; className?: string; style?: CSSProperties;
  hand?: Record<string, string | undefined>; tag?: string; children?: ReactNode;
}) {
  const vars = { ...(b1 && { "--b1": b1 }), ...(b2 && { "--b2": b2 }), ...(ar && { "--ar": ar }), ...style } as CSSProperties;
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
