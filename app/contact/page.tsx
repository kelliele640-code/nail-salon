import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/ContactForm";
import { HoursTable, OpenStatus } from "@/components/OpenStatus";
import { SalonMap } from "@/components/SalonMap";
import { SALON, tel } from "@/lib/salon";

export const metadata: Metadata = {
  title: "Contact & Hours",
  description: "Address, phone, opening hours and directions for Pedi N Nails Howard at 4 Howard St, Toronto.",
};

const plain = { textDecoration: "none" };

export default function ContactPage() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="label">Contact</p>
          <h1>Visit, call or send a note.</h1>
          <p className="lede">Walk-ins are welcome when a chair is free. To be sure of a time, book online or call ahead.</p>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap two-col">
          <div style={{ display: "grid", gap: 26 }}>
            <div className="info-rows">
              <div><span className="k">Address</span><span>{SALON.address[0]}<br />{SALON.address[1]}</span></div>
              <div><span className="k">Phone</span><a href={tel} style={plain}>{SALON.phoneDisplay}</a></div>
              <div><span className="k">Email</span><a href={"mailto:" + SALON.email} style={plain}>{SALON.email}</a></div>
              <div><span className="k">Instagram</span><a href={SALON.instagram} target="_blank" rel="noopener" style={plain}>{SALON.instagramHandle}</a></div>
              <div><span className="k">Parking</span><span>Add parking details</span></div>
              <div><span className="k">Transit</span><span>Add the nearest TTC stop</span></div>
              <div><span className="k">Access</span><span>Add step-free access details</span></div>
            </div>
            <div className="ctas" style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <Link className="btn btn-solid" href="/book">Book online</Link>
              <a className="btn btn-line" href={SALON.directionsUrl} target="_blank" rel="noopener">Get directions</a>
            </div>
          </div>
          <div style={{ display: "grid", gap: 28 }}>
            <SalonMap />
            <div>
              <div className="hours-head"><p className="label">Opening hours</p><OpenStatus /></div>
              <HoursTable />
            </div>
          </div>
        </div>
      </section>

      <section className="band sand">
        <div className="wrap two-col">
          <div style={{ display: "grid", gap: 16 }}>
            <p className="label">Message us</p>
            <h2>Send a note.</h2>
            <p className="lede">Questions about a design, a group booking or a gift card? We reply within one business day.</p>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}
