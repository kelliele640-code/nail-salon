import type { Metadata } from "next";
import Link from "next/link";
import { BookingForm } from "@/components/BookingForm";
import { SALON, tel } from "@/lib/salon";

export const metadata: Metadata = {
  title: "Book an Appointment",
  description: "Book a manicure, pedicure, Gel-X, acrylics or nail art at Pedi N Nails Howard in Toronto.",
};

export default function BookPage() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="label">Book online</p>
          <h1>Book an appointment.</h1>
          <p className="lede">Choose your services, a technician and a time. It takes about a minute, and we&apos;ll email you to confirm.</p>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <BookingForm />
        </div>
      </section>

      <section className="band sand">
        <div className="wrap two-col">
          <div style={{ display: "grid", gap: 16 }}>
            <p className="label">Groups &amp; events</p>
            <h2>Booking for three or more?</h2>
          </div>
          <div style={{ display: "grid", gap: 18 }}>
            <p className="lede">Bridal parties, birthdays and friends&apos; days out. Call us and we&apos;ll set aside chairs side by side, so everyone is done at the same time.</p>
            <div className="ctas" style={{ display: "flex", flexWrap: "wrap", gap: 12 }}><a className="btn btn-line" href={tel}>Call {SALON.phoneDisplay}</a><Link className="btn btn-line" href="/contact">Send a message</Link></div>
          </div>
        </div>
      </section>
    </>
  );
}
