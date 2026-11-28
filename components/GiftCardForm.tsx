"use client";

import { useState } from "react";
import { GIFT_CARD_DESIGNS, GIFT_CARD_OCCASIONS } from "@/lib/salon";
import { FormError, Honeypot, field, useSubmit } from "./forms";

type Design = (typeof GIFT_CARD_DESIGNS)[number];
const AMOUNTS = [25, 50, 75, 100, 150];

function Card({ design, amount, as = "div", on, onClick }: { design: Design; amount: string; as?: "div" | "button"; on?: boolean; onClick?: () => void }) {
  const inner = (
    <>
      <div className="wm">PEDI N NAILS<span>Howard · Toronto</span></div>
      <div><div className="occ">{GIFT_CARD_OCCASIONS[design]}</div><div className="amt">{amount}</div></div>
    </>
  );
  const cls = `gc ${design}${on ? " on" : ""}`;
  return as === "button"
    ? <button type="button" className={cls} aria-pressed={on} aria-label={`${design} design, ${GIFT_CARD_OCCASIONS[design]}`} onClick={onClick}>{inner}</button>
    : <div className={cls}>{inner}</div>;
}

export function GiftCardForm() {
  const [design, setDesign] = useState<Design>("espresso");
  const [preset, setPreset] = useState<number | "custom">(50);
  const [custom, setCustom] = useState("");
  const { status, sending, error, submit, setError } = useSubmit("/api/gift-cards");

  const amount = preset === "custom" ? Number(custom) : preset;
  const amountText = amount > 0 ? "$" + amount : "$—";

  if (status === "sent") {
    return (
      <div className="panel" role="status" style={{ gridColumn: "1 / -1" }}>
        <h2>Thank you, your gift card request is in.</h2>
        <p className="lede">We&apos;ve emailed you a copy. Online payment isn&apos;t set up yet, so we&apos;ll be in touch to take payment, then send the gift card on the date you chose.</p>
      </div>
    );
  }

  return (
    <form
      className="booking relative"
      onSubmit={(e) => {
        e.preventDefault();
        if (!Number.isInteger(amount) || amount < 10 || amount > 500) return setError("Please choose an amount between $10 and $500.");
        const f = e.currentTarget;
        submit({
          design, amount, recipientName: field(f, "recipientName"), recipientEmail: field(f, "recipientEmail"),
          senderName: field(f, "senderName"), senderEmail: field(f, "senderEmail"), sendOn: field(f, "sendOn"),
          message: field(f, "message"), website: field(f, "website"),
        });
      }}
    >
      <div className="booking-main">
        <div className="panel">
          <div className="panel-head"><div><p className="step-no">Step 1</p><h2>Choose a design</h2></div></div>
          <div className="gc-cards">
            {GIFT_CARD_DESIGNS.map((d) => <Card key={d} as="button" design={d} amount={amountText} on={design === d} onClick={() => setDesign(d)} />)}
          </div>
        </div>
        <div className="panel">
          <div className="panel-head"><div><p className="step-no">Step 2</p><h2>Choose an amount</h2></div></div>
          <div className="amounts">
            {AMOUNTS.map((a) => (
              <button key={a} type="button" className={"chip-btn" + (preset === a ? " active" : "")} aria-pressed={preset === a} onClick={() => setPreset(a)}>${a}</button>
            ))}
            <button type="button" className={"chip-btn" + (preset === "custom" ? " active" : "")} aria-pressed={preset === "custom"} onClick={() => setPreset("custom")}>Custom</button>
          </div>
          {preset === "custom" && (
            <div className="field" style={{ maxWidth: 220 }}>
              <label htmlFor="g-amount">Amount ($10 to $500)</label>
              <input id="g-amount" type="number" inputMode="numeric" min={10} max={500} step={1} value={custom} onChange={(e) => setCustom(e.target.value)} required />
            </div>
          )}
        </div>
        <div className="panel">
          <div className="panel-head"><div><p className="step-no">Step 3</p><h2>Add the details</h2></div></div>
          <div className="form-grid">
            <div className="field"><label htmlFor="g-to">Recipient&apos;s name</label><input id="g-to" name="recipientName" type="text" required maxLength={100} /></div>
            <div className="field"><label htmlFor="g-email">Recipient&apos;s email</label><input id="g-email" name="recipientEmail" type="email" required maxLength={254} /></div>
            <div className="field"><label htmlFor="g-from">Your name</label><input id="g-from" name="senderName" type="text" autoComplete="name" required maxLength={100} /></div>
            <div className="field"><label htmlFor="g-from-email">Your email</label><input id="g-from-email" name="senderEmail" type="email" autoComplete="email" required maxLength={254} /></div>
            <div className="field"><label htmlFor="g-date">Send on</label><input id="g-date" name="sendOn" type="date" /></div>
            <div className="field full"><label htmlFor="g-msg">Message</label><textarea id="g-msg" name="message" maxLength={500} placeholder="Happy birthday! Treat yourself to a long pedicure." /></div>
          </div>
        </div>
      </div>
      <aside className="panel summary" aria-label="Gift card summary">
        <Card design={design} amount={amountText} />
        <dl>
          <div><dt>Design</dt><dd>{design[0].toUpperCase() + design.slice(1)}</dd></div>
          <div><dt>Amount</dt><dd>{amountText}</dd></div>
          <div><dt>Delivery</dt><dd>By email, on the date you choose</dd></div>
        </dl>
        <Honeypot />
        <FormError error={error} />
        <button className="btn btn-solid" type="submit" disabled={sending}>{sending ? "Sending…" : "Request gift card"}</button>
        <p className="fine">Online payment isn&apos;t connected yet: we&apos;ll contact you to pay. Can be used for any service. Gift cards can&apos;t be exchanged for cash.</p>
      </aside>
    </form>
  );
}
