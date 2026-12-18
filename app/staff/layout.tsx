import type { Metadata } from "next";
import { connection } from "next/server";
import { StaffApp } from "@/components/staff/StaffApp";
import "./staff.css";

export const metadata: Metadata = {
  title: "Staff",
  robots: { index: false, follow: false },
};

/* Private back office for salon staff. Not linked from the public site.
   Rendered on each request so the Supabase settings are read from the server's environment at runtime
   (Cloudflare: wrangler.jsonc "vars"), not baked in at build time. The publishable key is safe in the browser:
   Row Level Security in supabase/staff.sql decides what each signed-in person can see. */
export default async function StaffLayout({ children }: LayoutProps<"/staff">) {
  await connection();
  const env = process.env;
  const url = env["NEXT_PUBLIC_SUPABASE_URL"] ?? "";
  const key = env["SUPABASE_PUBLISHABLE_KEY"] ?? env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"] ?? "";
  if (!url || !key) {
    return (
      <div className="staff-app">
        <div className="staff-body">
          <div className="card narrow">
            <h2>Staff area not set up yet</h2>
            <p>Set <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>SUPABASE_PUBLISHABLE_KEY</code> (see README, Staff back office).</p>
          </div>
        </div>
      </div>
    );
  }
  return <StaffApp url={url} anonKey={key}>{children}</StaffApp>;
}
