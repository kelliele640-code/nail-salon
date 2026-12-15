import type { Metadata } from "next";
import Link from "next/link";
import { Ph } from "@/components/Placeholder";
import type { MediaId } from "@/lib/media";

export const metadata: Metadata = {
  title: "Our Team",
  description: "Meet the nail technicians at Pedi N Nails Howard in Toronto.",
};

// Each work: placeholder colours, then the gallery shot code that replaces it once added.
type Work = [b1: string, b2: string, polish: string, photo: MediaId];
const TEAM: { name: string; portrait: MediaId; role: string; b1: string; b2: string; pills: string[]; bio: string; works: Work[] }[] = [
  { name: "Linh", portrait: "T1", role: "Nail art & hand painting · 9 years", b1: "#EADBD0", b2: "#A88B7A", pills: ["Nail art", "Chrome", "Florals"],
    bio: "Linh paints everything by hand, from a single flower to a full set of tiny portraits. Bring her a photo and she'll make it fit your nail shape.",
    works: [["#EADBD0", "#A88B7A", "#F1D9D3", "G07"], ["#D8D4D2", "#5E5654", "#C9C9CF", "G11"], ["#F0DCCB", "#C27E62", "#D2563F", "G13"]] },
  { name: "Kim", portrait: "T2", role: "Acrylic & sculpted sets · 12 years", b1: "#F1E1DA", b2: "#C49A8A", pills: ["Acrylic", "Coffin", "Stiletto"],
    bio: "Kim builds strong, slim acrylic sets that last. Clients book her for long shapes and clean, even French tips.",
    works: [["#F1E1DA", "#C49A8A", "#D98A9A", "G06"], ["#E2DCE3", "#7E6C82", "#4B2B4F", "G10"], ["#EDE3D6", "#A99480", "#8E2344", "G12"]] },
  { name: "Tony", portrait: "T3", role: "Pedicures & foot care · 7 years", b1: "#EDE3D6", b2: "#A99480", pills: ["Spa pedicure", "Hot stone", "Gel toes"],
    bio: "Tony's pedicures are known for the massage. He takes his time with callus care and always leaves a clean, glossy finish.",
    works: [["#EDE3D6", "#A99480", "#8E2344", "G08"], ["#E8E0EA", "#9C8BA8", "#B9A2D0", "G15"], ["#E4E9EA", "#6F8C90", "#2F6F73", "G16"]] },
  { name: "Mai", portrait: "T4", role: "Gel-X & natural nails · 6 years", b1: "#E8E0EA", b2: "#9C8BA8", pills: ["Gel-X", "Builder gel", "Micro French"],
    bio: "Mai specialises in natural-looking length and healthy nails. Her Gel-X sets are light, thin and last up to four weeks.",
    works: [["#E8E0EA", "#9C8BA8", "#B9A2D0", "G09"], ["#E4E9EA", "#6F8C90", "#2F6F73", "G14"], ["#F2E6D6", "#B99A6C", "#C9A96A", "G05"]] },
];

export default function TeamPage() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="label">Our team</p>
          <h1>The hands behind every set.</h1>
          <p className="lede">Pick the technician whose style you love, or choose No preference when you book and we&apos;ll match you with the first available.</p>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="team">
            {TEAM.map((m) => (
              <article key={m.name} className="member">
                <Ph photo={m.portrait} sizes="(max-width: 760px) 100vw, 40vw" className="portrait" b1={m.b1} b2={m.b2} tag="Portrait" />
                <div className="info">
                  <span className="role">{m.role}</span>
                  <h2>{m.name}</h2>
                  <div className="pills">{m.pills.map((p) => <span key={p} className="tag-pill">{p}</span>)}</div>
                  <p>{m.bio}</p>
                  <div className="works">{m.works.map(([b1, b2, polish, shot]) => <Ph key={shot} photo={shot} sizes="(max-width: 760px) 33vw, 160px" b1={b1} b2={b2} hand={{ polish }} />)}</div>
                  <Link className="btn btn-line" href={"/book?tech=" + m.name} style={{ justifySelf: "start" }}>Book with {m.name}</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band sand">
        <div className="wrap two-col">
          <div style={{ display: "grid", gap: 16 }}><p className="label">Careers</p><h2>Join the team.</h2></div>
          <div style={{ display: "grid", gap: 18 }}>
            <p className="lede">We&apos;re always glad to meet experienced nail technicians. Send us your Instagram and a few lines about yourself.</p>
            <Link className="btn btn-line" href="/contact" style={{ justifySelf: "start" }}>Get in touch</Link>
          </div>
        </div>
      </section>
    </>
  );
}
