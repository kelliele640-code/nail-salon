import type { Metadata } from "next";
import { SALON } from "@/lib/salon";

export const metadata: Metadata = {
  title: "FAQ & Policies",
  description: "Answers about booking, services, prices, policies and aftercare at Pedi N Nails Howard in Toronto.",
};

const GROUPS: { id: string; title: string; nav: string; qa: [string, string][] }[] = [
  { id: "faq-booking", title: "Booking", nav: "Booking", qa: [
    ["Do I need an appointment?", "Booking online is the surest way to get the time and technician you want. Walk-ins are welcome when a chair is free; call ahead to check same-day availability."],
    ["How do I book?", "Use the Book button on any page, or call us. You'll get a confirmation by email, and we'll be in touch if anything needs to change."],
    ["Can I choose my technician?", "Yes. Pick a technician when you book, or choose No preference and we'll match you with the first available."],
    ["Do you take group bookings?", "Yes, for bridal parties, birthdays and friends. For three or more people, please call so we can seat you together."],
  ] },
  { id: "faq-services", title: "Services", nav: "Services", qa: [
    ["Should I book a fill or a new full set?", "Book a fill if your set is two to three weeks old and still intact. If more than two nails have lifted or broken, or you want a new shape or length, book a full set."],
    ["What's the difference between gel and regular polish?", "Regular polish air-dries and is easy to change at home. Gel is cured under a lamp, stays glossy for two to three weeks and needs a soak-off removal."],
    ["Can you copy a design from a photo?", "Usually, yes. Bring the photo or add it to your booking notes. We'll tell you the price and time before we start."],
    ["Do you do kids' nails?", "Yes. Kids under 10 can have a manicure, pedicure or polish change. A parent or guardian should stay in the salon."],
  ] },
  { id: "faq-pricing", title: "Pricing & payment", nav: "Pricing & payment", qa: [
    ["Do nail designs cost extra?", "Yes. Simple art starts at $5 for two nails and custom sets start at $20. Your technician will confirm the price first."],
    ["Why do some prices say “from”?", "Enhancements and nail art depend on length and detail. The listed price is the starting point; your technician confirms before starting."],
    ["How can I pay?", "Payment methods are to be confirmed. Tips can be added on card."],
  ] },
  { id: "faq-policies", title: "Policies", nav: "Policies", qa: [
    ["What is your cancellation policy?", "Cancel or move your appointment free of charge up to 24 hours before by replying to your confirmation email or calling us."],
    ["What if I'm running late?", "Please call us. If you're more than 15 minutes late we may need to shorten the service or move your appointment."],
    ["Do you need a deposit?", "Not for regular appointments. Groups of three or more may be asked for a deposit to hold the chairs."],
    ["What if my nails chip?", "If gel chips or lifts within 7 days, come back and we'll fix that nail free of charge."],
  ] },
  { id: "faq-aftercare", title: "Aftercare", nav: "Aftercare", qa: [
    ["How do I make my gel last longer?", "Wear gloves for cleaning and dishes, use cuticle oil daily, and don't pick or peel. Book a removal instead of pulling gel off."],
    ["How often should I get a fill?", "Every two to three weeks for acrylic and Gel-X. Waiting longer makes lifting and breaks more likely."],
    ["Is it safe to remove gel at home?", "It's safer to book a removal. Peeling gel takes layers of your natural nail with it."],
  ] },
];

export default function FaqPage() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="label">FAQ &amp; policies</p>
          <h1>Before you book.</h1>
          <p className="lede">Answers to the questions we hear most. Still not sure? Call us at {SALON.phoneDisplay}.</p>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap faq-page">
          <nav className="faq-side" aria-label="FAQ topics">
            {GROUPS.map((g) => <a key={g.id} href={"#" + g.id}>{g.nav}</a>)}
          </nav>
          <div>
            {GROUPS.map((g) => (
              <div key={g.id} className="faq-group" id={g.id}>
                <h2>{g.title}</h2>
                <div className="faq">
                  {g.qa.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
