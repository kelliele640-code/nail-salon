import type { Metadata } from "next";
import Link from "next/link";
import { GalleryGrid } from "@/components/GalleryGrid";
import { SALON } from "@/lib/salon";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Recent nail sets from Pedi N Nails Howard in Toronto: French, chrome, cat-eye, ombré, Gel-X, acrylics and nail art.",
};

export default function GalleryPage() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="label">Gallery</p>
          <h1>Recent sets from the studio.</h1>
          <p className="lede">Real work from our technicians. Find a look you like, then book it or bring the photo to your appointment.</p>
          <div className="ctas"><Link className="btn btn-solid" href="/book">Book a set</Link><a className="btn btn-line" href={SALON.instagram} target="_blank" rel="noopener">Instagram</a></div>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap" style={{ display: "grid", gap: 36 }}>
          <GalleryGrid />
        </div>
      </section>

      <section className="ig-band">
        <div className="wrap">
          <div style={{ display: "grid", gap: 12 }}>
            <h2>More on Instagram.</h2>
            <p>New sets every week at {SALON.instagramHandle}.</p>
          </div>
          <a className="btn btn-light" href={SALON.instagram} target="_blank" rel="noopener">Follow on Instagram</a>
        </div>
      </section>
    </>
  );
}
