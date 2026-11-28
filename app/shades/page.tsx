import type { Metadata } from "next";
import { ShadeFamilies } from "@/components/ShadeFamilies";

export const metadata: Metadata = {
  title: "Shade Picker",
  description: "Browse nail polish colours by family and finish, and choose your shade before your appointment.",
};

export default function ShadesPage() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="label">Shade picker</p>
          <h1>Browse our polish wall from home.</h1>
          <p className="lede">Browse by colour family and finish, then mention your favourite when you book. Swatches show tone and finish; the polish on our wall may differ slightly.</p>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap" style={{ display: "grid", gap: 40 }}>
          <ShadeFamilies />
        </div>
      </section>
    </>
  );
}
