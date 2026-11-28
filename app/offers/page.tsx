import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Offers & Rewards",
  description: "Current offers and the loyalty card at Pedi N Nails Howard in Toronto.",
};

export default function OffersPage() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="label">Offers &amp; rewards</p>
          <h1>A little extra, every visit.</h1>
          <p className="lede">Current offers and our loyalty card. Mention an offer when you book, or add the code in your booking notes.</p>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap offers">
          <article className="offer"><span className="label">First visit</span><span className="big">20% off</span><h3>Your first gel service</h3><p>New to the salon? Take 20% off any gel manicure or gel pedicure on your first visit.</p><span className="code">Code: FIRST20</span></article>
          <article className="offer"><span className="label">Birthday month</span><span className="big">$10 off</span><h3>A birthday treat</h3><p>Any service of $35 or more during your birthday month. Just show ID at checkout.</p><span className="code">No code needed</span></article>
          <article className="offer"><span className="label">Refer a friend</span><span className="big">$10 each</span><h3>Bring a friend</h3><p>When a friend books with your name, you both get $10 off your next visit.</p><span className="code">Add your name to their booking</span></article>
        </div>
      </section>

      <section className="band sand">
        <div className="wrap two-col" style={{ alignItems: "center" }}>
          <div style={{ display: "grid", gap: 18 }}>
            <p className="label">Loyalty card</p>
            <h2>Ten visits, one treat.</h2>
            <p className="lede">Get a stamp for every visit of $35 or more. On your tenth visit, take $20 off. We keep your card at the front desk, so there&apos;s nothing to carry.</p>
            <Link className="btn btn-solid" href="/book" style={{ justifySelf: "start" }}>Book your next visit</Link>
          </div>
          <div className="reward">
            <h3>Your card</h3>
            <div className="stamps">
              {[1, 2, 3, 4].map((n) => <span key={n} className="stamp on">✓</span>)}
              {[5, 6, 7, 8, 9].map((n) => <span key={n} className="stamp">{n}</span>)}
              <span className="stamp gift">$20<br />off</span>
            </div>
            <p style={{ fontSize: ".85rem" }}>Example card with four visits stamped.</p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap prose">
          <h2>The fine print</h2>
          <ul>
            <li>One offer per visit. Offers can&apos;t be combined with each other or with gift card promotions.</li>
            <li>Offers apply to the service price before tax and tip.</li>
            <li>Loyalty stamps have no cash value and can&apos;t be transferred.</li>
            <li>We may change or end an offer at any time. Offers already booked will be honoured.</li>
          </ul>
        </div>
      </section>
    </>
  );
}
