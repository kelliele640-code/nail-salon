"use client";

import { ChangePassword, useStaff } from "@/components/staff/StaffApp";
import { STAFF_LOGIN_DOMAIN } from "@/lib/staff";

export default function StaffAccount() {
  const { supabase, profile } = useStaff();
  return (
    <>
      <h1>Your account</h1>
      <div className="card narrow" style={{ margin: "0 0 16px" }}>
        <p><b>{profile.display_name}</b></p>
        <p className="muted">Sign-in: {profile.login_id} · Role: {profile.role}</p>
        {!profile.login_id.includes("@") && <p className="muted" style={{ fontSize: 13 }}>You can also sign in with {profile.login_id}@{STAFF_LOGIN_DOMAIN}.</p>}
      </div>
      <div style={{ maxWidth: 420 }}><ChangePassword supabase={supabase} /></div>
    </>
  );
}
