import type { Metadata } from "next";
import Link from "next/link";
import { ServicesMenu } from "@/components/ServicesMenu";
import { SALON, tel } from "@/lib/salon";

export const metadata: Metadata = {
  title: "Services & Prices",
  description: "Full menu and prices for manicures, pedicures, Gel-X, acrylics, nail art, waxing and kids services at Pedi N Nails Howard in Toronto.",
};

export default function ServicesPage() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="label">Services &amp; prices</p>
          <h1>The full menu, priced up front.</h1>
          <p className="lede">Every service at the salon, how long it takes and what it costs. Tap <b style={{ fontWeight: 500, color: "var(--ink)" }}>Add</b> on anything you want and we&apos;ll total the time and price for your visit before you book.</p>
        </div>
      </section>

      <ServicesMenu />

      {/* GOOD TO KNOW */}
      <section className="band sand" aria-labelledby="notes-h">
        <div className="wrap">
          <div className="sec-head">
            <p className="label">Good to know</p>
            <h2 id="notes-h">Before your appointment.</h2>
          </div>
          <div className="notes">
            <div><b>“From” prices</b><p>Enhancements and nail art depend on length and detail. Your technician confirms the price before starting.</p></div>
            <div><b>Removing old product</b><p>Coming in with gel or extensions from another salon? Add a removal so we book enough time.</p></div>
            <div><b>Cancelling</b><p>Cancel or move your appointment free of charge up to 24 hours before.</p></div>
            <div><b>Payment</b><p>Payment methods to be confirmed. Tips can be added on card.</p></div>
          </div>
        </div>
      </section>

      {/* NOT SURE */}
      <section className="band" aria-labelledby="guides-h">
        <div className="wrap">
          <div className="sec-head">
            <p className="label">Not sure what to book?</p>
            <h2 id="guides-h">Quick answers.</h2>
          </div>
          <div className="guides">
            <Link className="guide" href="/article-gel-vs-polish">
              <span className="cat-label">Manicures</span>
              <h3>Gel or regular polish?</h3>
              <p>Regular polish is quick and easy to change. Gel lasts two to three weeks and stays shiny, but needs a soak-off removal.</p>
            </Link>
            <Link className="guide" href="/faq#faq-services">
              <span className="cat-label">Enhancements</span>
              <h3>Fill or new full set?</h3>
              <p>Book a fill if your set is two to three weeks old and intact. If several nails have lifted, or you want a new shape, book a full set.</p>
            </Link>
            <Link className="guide" href="/article-acrylic-gelx-dip">
              <span className="cat-label">Enhancements</span>
              <h3>Acrylic, Gel-X or builder gel?</h3>
              <p>Acrylic is the strongest for long shapes. Gel-X feels lighter and more natural. Builder gel strengthens without adding length.</p>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-band" aria-labelledby="cta-h">
        <div className="wrap">
          <div style={{ display: "grid", gap: 14 }}>
            <h2 id="cta-h">Ready when you are.</h2>
            <p>Book online in about a minute, or call the salon at <span className="phone">{SALON.phoneDisplay}</span>.</p>
          </div>
          <div className="ctas">
            <Link className="btn btn-light" href="/book">Book online</Link>
            <a className="btn btn-line" style={{ color: "var(--on-dark)", borderColor: "rgba(251,246,239,.6)" }} href={tel}>Call the salon</a>
          </div>
        </div>
      </section>
    </>
  );
}
