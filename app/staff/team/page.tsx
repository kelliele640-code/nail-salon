"use client";

import { useState } from "react";
import { Badge, useStaff } from "@/components/staff/StaffApp";
import type { Role, StaffProfile } from "@/lib/staff";

export default function StaffTeam() {
  const { supabase, profile, isAdmin, staff, reloadStaff } = useStaff();
  const [error, setError] = useState("");

  async function update(s: StaffProfile, patch: Partial<Pick<StaffProfile, "role" | "active" | "display_name">>) {
    if (s.id === profile.id && (patch.active === false || (patch.role && patch.role === "staff"))) {
      if (!confirm("This changes your own access. Continue?")) return;
    }
    const { error } = await supabase.from("staff_profiles").update(patch).eq("id", s.id);
    setError(error?.message ?? "");
    reloadStaff();
  }

  return (
    <>
      <h1>Team</h1>
      <p className="muted">
        Everyone who can sign in to this staff area. New logins and password resets are made by the website developer with
        <code>scripts/staff-accounts.mjs</code>.{isAdmin ? " Switch someone off here to stop their access at once." : ""}
      </p>
      {error && <p className="err">{error}</p>}
      <div className="card table-wrap">
        <table>
          <thead><tr><th>Name</th><th>Staff ID</th><th>Role</th><th>Access</th></tr></thead>
          <tbody>
            {staff.map((s) => (
              <tr key={s.id}>
                <td>{s.display_name}{s.must_change_password ? <> <Badge tone="warn">Hasn&apos;t signed in yet</Badge></> : null}</td>
                <td>{s.login_id}</td>
                <td>
                  {isAdmin ? (
                    <select value={s.role} onChange={(e) => update(s, { role: e.target.value as Role })}>
                      <option value="owner">Owner</option><option value="admin">Admin</option><option value="staff">Staff</option>
                    </select>
                  ) : s.role}
                </td>
                <td>
                  {isAdmin ? (
                    <button className={"btn small" + (s.active ? " line" : "")} onClick={() => update(s, { active: !s.active })}>
                      {s.active ? "On · switch off" : "Off · switch on"}
                    </button>
                  ) : s.active ? <Badge tone="ok">On</Badge> : <Badge tone="bad">Off</Badge>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted" style={{ fontSize: 13 }}>Owner and admin can edit supplies, usage per service and this list. Staff can see everything, log services, restock and use the calendar.</p>
    </>
  );
}
