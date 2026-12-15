import type { Metadata } from "next";
import Link from "next/link";
import { Ph } from "@/components/Placeholder";
import { SALON } from "@/lib/salon";

export const metadata: Metadata = {
  title: "About Us",
  description: "Pedi N Nails Howard is a calm, clean nail studio in Toronto.",
};

export default function AboutPage() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="label">About us</p>
          <h1>A calm, clean studio in Toronto.</h1>
          <p className="lede">Unhurried appointments, careful technicians and tools sterilized after every client.</p>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap two-col">
          <div className="story-img"><Ph photo="A1" priority b1="#EADBD0" b2="#A88B7A" hand={{ polish: "#F1D9D3", x: "24%", w: "52%", r: "-12deg", y: "-12%" }} tag="Photo of the salon" /></div>
          <div className="prose">
            <h2 style={{ marginTop: 0 }}>Our story</h2>
            <p>Pedi N Nails Howard opened in [year] with a simple idea: a nail appointment should feel like time off, not another errand. We kept the room quiet, the chairs comfortable and the schedule loose enough that nobody feels rushed.</p>
            <p>Our technicians have been doing nails for between six and twelve years. Some love long sculpted sets, some love hand-painted art, and one of them is famous for his pedicure massage. You can book any of them, or let us match you.</p>
            <p>Most of our clients are neighbours. Many come every two or three weeks, and we know their shape, their shade and how they like their coffee.</p>
            <p style={{ fontSize: ".9rem" }}>[Replace this story with the salon&apos;s own history and details.]</p>
          </div>
        </div>
      </section>

      <section className="band sand">
        <div className="wrap">
          <div className="sec-head"><p className="label">Hygiene</p><h2>How we keep you safe.</h2></div>
          <div className="notes">
            <div><b>Sterilized tools</b><p>Metal tools are cleaned and sterilized after every client, and opened in front of you.</p></div>
            <div><b>Single-use files</b><p>Files, buffers and pedicure liners are used once and thrown away.</p></div>
            <div><b>Clean tubs</b><p>Pedicure tubs are drained, scrubbed and disinfected between every guest.</p></div>
            <div><b>Fresh air</b><p>Ventilation at every station keeps the room comfortable and free of fumes.</p></div>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="sec-head"><p className="label">The room</p><h2>Come in and sit down.</h2></div>
          <div className="room">
            <figure><Ph photo="H3" sizes="(max-width: 760px) 100vw, 33vw" b1="#EFE3D8" b2="#B49580" tag="Photo of manicure stations" /><h3>Manicure stations</h3><p>Stations face the polish wall, so you can choose your shade from your seat.</p></figure>
            <figure><Ph photo="H4" sizes="(max-width: 760px) 100vw, 33vw" b1="#EDE3D6" b2="#A99480" tag="Photo of pedicure chairs" /><h3>Pedicure lounge</h3><p>Deep massage chairs, warm soaks and fresh liners for every guest.</p></figure>
            <figure><Ph photo="A2" sizes="(max-width: 760px) 100vw, 33vw" b1="#F2E6D6" b2="#B99A6C" tag="Photo of the front desk" /><h3>Front desk</h3><p>Where we keep your loyalty card and your favourite shade on file.</p></figure>
          </div>
        </div>
      </section>

      <section className="band paper">
        <div className="wrap">
          <div className="sec-head"><p className="label">Products</p><h2>What we use on your nails.</h2><p className="lede">Professional polish, gel and care brands. [Add the brands the salon uses.]</p></div>
          <div className="brands"><div className="brand-box">Polish brand</div><div className="brand-box">Gel brand</div><div className="brand-box">Gel-X system</div><div className="brand-box">Care &amp; lotion</div></div>
        </div>
      </section>

      <section className="cta-band">
        <div className="wrap">
          <div style={{ display: "grid", gap: 14 }}><h2>We&apos;d love to see you.</h2><p>Book online in about a minute, or call <span className="phone">{SALON.phoneDisplay}</span>.</p></div>
          <div className="ctas"><Link className="btn btn-light" href="/book">Book online</Link><Link className="btn btn-line" style={{ color: "var(--on-dark)", borderColor: "rgba(251,246,239,.6)" }} href="/contact">Find us</Link></div>
        </div>
      </section>
    </>
  );
}
