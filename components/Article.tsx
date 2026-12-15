import Link from "next/link";
import type { ReactNode } from "react";
import { Ph } from "./Placeholder";

export const ARTICLES = {
  "gel-vs-polish": { photo: "J1" as const, href: "/article-gel-vs-polish", title: "Gel or regular polish? How to choose in two minutes", lede: "How long each lasts, how removal works, and which one suits your week.", cat: "Booking guide", time: "3 min read", b1: "#F1E1DA", b2: "#C49A8A", polish: "#D98A9A" },
  "acrylic-gelx-dip": { photo: "J2" as const, href: "/article-acrylic-gelx-dip", title: "Acrylic, Gel-X or dip: which one is right for you?", lede: "Strength, feel, upkeep and price, compared side by side.", cat: "Enhancements", time: "4 min read", b1: "#EFE3D8", b2: "#B49580", polish: "#F3EAE2" },
  "nail-shapes": { photo: "J3" as const, href: "/article-nail-shapes", title: "Almond, square, coffin: finding your nail shape", lede: "What each shape suits, and which ones hold up best for everyday life.", cat: "Nail care", time: "4 min read", b1: "#E2DCE3", b2: "#7E6C82", polish: "#4B2B4F" },
};
export type ArticleId = keyof typeof ARTICLES;

export const articleMetadata = (id: ArticleId) => ({
  title: { absolute: ARTICLES[id].title + " · Pedi N Nails Howard" },
  description: ARTICLES[id].lede,
});

export function Article({ id, related, children }: { id: ArticleId; related: [string, string][]; children: ReactNode }) {
  const a = ARTICLES[id];
  const more = (Object.keys(ARTICLES) as ArticleId[]).filter((k) => k !== id);
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <div className="article-head">
            <p className="label"><Link href="/journal" style={{ textDecoration: "none" }}>Journal</Link> · {a.cat}</p>
            <h1 style={{ fontSize: "clamp(2.4rem,5vw,4rem)" }}>{a.title}</h1>
            <p className="lede">{a.lede}</p>
            <div className="article-meta"><span>{a.time}</span><span>November 2026</span><span>By the Pedi N Nails team</span></div>
          </div>
          <div className="article-hero"><Ph photo={a.photo} priority sizes="100vw" b1={a.b1} b2={a.b2} hand={{ polish: a.polish, x: "38%", w: "26%", y: "-38%" }} tag="Article photo" /></div>
        </div>
      </section>
      <section className="band" style={{ paddingTop: "clamp(24px,3vw,40px)" }}>
        <div className="wrap article-body">
          <article className="prose">{children}</article>
          <aside className="panel article-aside">
            <p className="label">Related services</p>
            <ul>{related.map(([name, price]) => <li key={name}><b>{name}</b><span>{price}</span></li>)}</ul>
            <Link className="btn btn-solid" href="/book">Book now</Link>
            <p className="label" style={{ marginTop: 8 }}>More from the journal</p>
            <ul>{more.map((k) => <li key={k}><Link href={ARTICLES[k].href} style={{ textDecoration: "none" }}><b>{ARTICLES[k].title}</b></Link></li>)}</ul>
          </aside>
        </div>
      </section>
    </>
  );
}
