import type { Metadata } from "next";
import { SALON } from "@/lib/salon";

export const metadata: Metadata = {
  title: { absolute: "Privacy Policy · Pedi N Nails Howard" },
  description: "How Pedi N Nails Howard handles your personal information.",
};

export default function PrivacyPage() {
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="label">Privacy</p>
          <h1>Privacy policy.</h1>
          <p className="lede">Last updated: [date]</p>
        </div>
      </section>
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap prose">
          <div className="callout"><b>Template</b><p>This is a starting draft. Have it reviewed so it matches how the salon actually collects and uses information, and Canada&apos;s private-sector privacy law (PIPEDA).</p></div>
          <h2>What we collect</h2>
          <p>When you book, buy a gift card or contact us, we collect your name, phone number, email address, and any notes you choose to share, such as allergies or design requests.</p>
          <h2>How we use it</h2>
          <ul>
            <li>To book, confirm and remind you about appointments.</li>
            <li>To send gift cards you buy to the person you choose.</li>
            <li>To reply to your messages.</li>
            <li>To keep notes that help us serve you, such as your preferred shape or shade.</li>
          </ul>
          <p>We don&apos;t sell your information. We only send marketing emails or texts if you agree to receive them, and you can opt out at any time.</p>
          <h2>Service providers</h2>
          <p>Booking requests, messages and gift card requests are stored with Supabase, our database provider, and confirmation emails are sent through Resend. [Add the payment provider once gift card payments are connected.] They process your information under their own privacy policies.</p>
          <h2>Cookies and analytics</h2>
          <p>This website may use basic analytics to understand which pages are visited. [Describe any analytics or cookies used.]</p>
          <h2>How long we keep it</h2>
          <p>We keep client records for as long as you visit us and for a reasonable time afterwards, then delete them.</p>
          <h2>Your choices</h2>
          <p>You can ask to see, correct or delete the information we hold about you. Contact us at {SALON.email} or {SALON.phoneDisplay}.</p>
        </div>
      </section>
    </>
  );
}
