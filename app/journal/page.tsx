import type { Metadata } from "next";
import Link from "next/link";
import { Ph } from "@/components/Placeholder";

export const metadata: Metadata = {
  title: "Journal",
  description: "Short guides to nail services, shapes, shades and aftercare from Pedi N Nails Howard in Toronto.",
};

const small = (polish: string) => ({ polish, x: "34%", w: "34%", y: "-30%" });

const POSTS = [
  { href: "/article-acrylic-gelx-dip", photo: "J2" as const, b1: "#EFE3D8", b2: "#B49580", polish: "#F3EAE2", cat: "Enhancements", title: "Acrylic, Gel-X or dip: which one is right for you?", text: "Strength, feel, upkeep and price, compared side by side.", time: "4 min read" },
  { href: "/article-nail-shapes", photo: "J3" as const, b1: "#E2DCE3", b2: "#7E6C82", polish: "#4B2B4F", cat: "Nail care", title: "Almond, square, coffin: finding your nail shape", text: "What each shape suits, and which ones hold up best for everyday life.", time: "4 min read" },
];
const SOON = [
  { photo: "G04" as const, b1: "#E3E6DA", b2: "#8E9C83", polish: "#9AAA8C", cat: "Nail care", title: "Winter hands: keeping cuticles happy in the cold" },
  { photo: "G12" as const, b1: "#EFE0E2", b2: "#B98890", polish: "#EDBFC2", cat: "Booking guide", title: "Wedding nails: a simple planning timeline" },
  { photo: "G15" as const, b1: "#EDE3D6", b2: "#A99480", polish: "#8E2344", cat: "Pedicures", title: "How often should you get a pedicure?" },
];

export default function JournalPage() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="label">Journal</p>
          <h1>Notes from the studio.</h1>
          <p className="lede">Short, practical guides to help you choose your service, shape and shade.</p>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <Link className="feature" href="/article-gel-vs-polish">
            <Ph photo="J1" priority b1="#F1E1DA" b2="#C49A8A" hand={{ polish: "#D98A9A", x: "30%", w: "40%", y: "-24%" }} />
            <div className="txt"><span className="label">Booking guide</span><h2>Gel or regular polish? How to choose in two minutes</h2><p className="lede">How long each lasts, how removal works, and which one suits your week.</p><span className="link-arrow" style={{ justifySelf: "start" }}>Read the guide →</span></div>
          </Link>
          <div className="posts">
            {POSTS.map((p) => (
              <Link key={p.href} className="post" href={p.href}>
                <Ph photo={p.photo} sizes="(max-width: 760px) 100vw, 33vw" b1={p.b1} b2={p.b2} hand={small(p.polish)} />
                <span className="cat">{p.cat}</span><h3>{p.title}</h3><p>{p.text}</p><span className="time">{p.time}</span>
              </Link>
            ))}
            {SOON.map((p) => (
              <div key={p.title} className="post soon">
                <Ph photo={p.photo} sizes="(max-width: 760px) 100vw, 33vw" b1={p.b1} b2={p.b2} hand={small(p.polish)} />
                <span className="cat">{p.cat}</span><h3>{p.title}</h3><span className="time">Coming soon</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
