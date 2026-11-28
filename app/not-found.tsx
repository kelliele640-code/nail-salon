import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: { absolute: "Page Not Found · Pedi N Nails Howard" },
  description: "This page could not be found.",
};

export default function NotFound() {
  return (
    <section className="page-head lost">
      <div className="wrap">
        <p className="label">Page not found</p>
        <h1>This page has gone for a soak.</h1>
        <p className="lede">The link may be old or mistyped. Try one of these instead.</p>
        <div className="ctas"><Link className="btn btn-solid" href="/">Home</Link><Link className="btn btn-line" href="/services">Services &amp; prices</Link><Link className="btn btn-line" href="/book">Book now</Link></div>
      </div>
    </section>
  );
}
