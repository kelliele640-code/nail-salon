"use client";

import { FormError, Honeypot, field, useSubmit } from "./forms";

export function ContactForm() {
  const { status, sending, error, submit } = useSubmit("/api/contact");

  if (status === "sent") {
    return (
      <div className="panel" role="status">
        <h3>Thanks, your message is on its way.</h3>
        <p>We reply within one business day.</p>
      </div>
    );
  }

  return (
    <form
      className="panel relative"
      onSubmit={(e) => {
        e.preventDefault();
        const f = e.currentTarget;
        submit({ name: field(f, "name"), contact: field(f, "contact"), message: field(f, "message"), website: field(f, "website") });
      }}
    >
      <div className="form-grid">
        <div className="field"><label htmlFor="c-name">Name</label><input id="c-name" name="name" type="text" autoComplete="name" required maxLength={100} /></div>
        <div className="field"><label htmlFor="c-contact">Phone or email</label><input id="c-contact" name="contact" type="text" required maxLength={254} /></div>
        <div className="field full"><label htmlFor="c-msg">Message</label><textarea id="c-msg" name="message" required maxLength={2000} /></div>
      </div>
      <Honeypot />
      <FormError error={error} />
      <button className="btn btn-solid" type="submit" style={{ justifySelf: "start" }} disabled={sending}>{sending ? "Sending…" : "Send message"}</button>
    </form>
  );
}
