import type { Metadata } from "next";
import { GiftCardForm } from "@/components/GiftCardForm";

export const metadata: Metadata = {
  title: "E-Gift Cards",
  description: "Send a Pedi N Nails Howard e-gift card by email. Use it for any service at our Toronto salon.",
};

export default function GiftCardsPage() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="label">E-Gift Cards</p>
          <h1>Give an hour just for them.</h1>
          <p className="lede">Send a gift card by email in a few minutes. It can be used for any service at the salon.</p>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <GiftCardForm />
        </div>
      </section>

      <section className="band sand">
        <div className="wrap">
          <div className="sec-head"><p className="label">How it works</p><h2>Three easy steps.</h2></div>
          <ol className="howto-steps">
            <li><span className="n">1</span><b>Choose and pay</b><p>Pick a design and amount, add a message and check out securely.</p></li>
            <li><span className="n">2</span><b>We email it</b><p>The gift card arrives in their inbox on the date you chose, with your message.</p></li>
            <li><span className="n">3</span><b>They book</b><p>They book any service and show the code at the salon. Any balance stays on the card.</p></li>
          </ol>
        </div>
      </section>
    </>
  );
}
