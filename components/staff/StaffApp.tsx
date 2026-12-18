"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { createClient, type Session, type SupabaseClient } from "@supabase/supabase-js";
import { isAdminRole, loginToEmail, type StaffProfile } from "@/lib/staff";

type Ctx = { supabase: SupabaseClient; profile: StaffProfile; isAdmin: boolean; staff: StaffProfile[]; reloadStaff: () => void };
const StaffCtx = createContext<Ctx | null>(null);
export function useStaff() {
  const c = useContext(StaffCtx);
  if (!c) throw new Error("useStaff must be used inside <StaffApp>");
  return c;
}

const NAV = [
  { href: "/staff", label: "Today" },
  { href: "/staff/calendar", label: "Calendar" },
  { href: "/staff/bookings", label: "Bookings" },
  { href: "/staff/inventory", label: "Inventory" },
  { href: "/staff/team", label: "Team" },
  { href: "/staff/account", label: "Account" },
];

export function StaffApp({ url, anonKey, children }: { url: string; anonKey: string; children: ReactNode }) {
  const supabase = useMemo(
    () => createClient(url, anonKey, { auth: { persistSession: true, autoRefreshToken: true, storageKey: "pnn-staff-auth" } }),
    [url, anonKey],
  );
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  // The profile is stored with the user it belongs to, so a different sign-in never shows someone else's.
  const [loaded, setLoaded] = useState<{ uid: string; profile: StaffProfile | null } | null>(null);
  const [staff, setStaff] = useState<StaffProfile[]>([]);
  const pathname = usePathname();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  const userId = session?.user.id;
  const fetchProfile = useCallback(async () => {
    if (!userId) return null;
    const { data } = await supabase.from("staff_profiles").select("*").eq("id", userId).maybeSingle();
    return { uid: userId, profile: data && data.active ? (data as StaffProfile) : null };
  }, [supabase, userId]);
  const loadProfile = useCallback(async () => {
    const r = await fetchProfile();
    if (r) setLoaded(r);
  }, [fetchProfile]);
  const profile = userId && loaded?.uid === userId ? loaded.profile : undefined;
  const fetchStaff = useCallback(async () => {
    const { data } = await supabase.from("staff_profiles").select("*").order("display_name");
    return (data ?? []) as StaffProfile[];
  }, [supabase]);
  const reloadStaff = useCallback(async () => setStaff(await fetchStaff()), [fetchStaff]);

  useEffect(() => {
    let live = true;
    fetchProfile().then((r) => { if (live && r) setLoaded(r); });
    return () => { live = false; };
  }, [fetchProfile]);
  useEffect(() => {
    if (!profile) return;
    let live = true;
    fetchStaff().then((r) => { if (live) setStaff(r); });
    return () => { live = false; };
  }, [profile, fetchStaff]);

  if (session === undefined || (session && profile === undefined)) return <Shell><p className="muted">Loading…</p></Shell>;
  if (!session) return <Shell><SignIn supabase={supabase} /></Shell>;
  if (!profile) {
    return (
      <Shell>
        <div className="card narrow">
          <h2>No staff access</h2>
          <p>This account isn&apos;t on the staff list, or it has been switched off. Ask the owner to check the Team page.</p>
          <button className="btn" onClick={() => supabase.auth.signOut()}>Sign out</button>
        </div>
      </Shell>
    );
  }
  if (profile.must_change_password) {
    return <Shell><ChangePassword supabase={supabase} first onDone={loadProfile} /></Shell>;
  }

  const isAdmin = isAdminRole(profile.role);
  return (
    <StaffCtx.Provider value={{ supabase, profile, isAdmin, staff, reloadStaff }}>
      <Shell
        nav={
          <nav className="staff-nav" aria-label="Staff">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} className={pathname === n.href ? "on" : undefined}>{n.label}</Link>
            ))}
          </nav>
        }
        user={
          <div className="staff-user">
            <span>{profile.display_name}{isAdmin ? " · " + profile.role : ""}</span>
            <button className="link" onClick={() => supabase.auth.signOut()}>Sign out</button>
          </div>
        }
      >
        {children}
      </Shell>
    </StaffCtx.Provider>
  );
}

function Shell({ children, nav, user }: { children: ReactNode; nav?: ReactNode; user?: ReactNode }) {
  return (
    <div className="staff-app">
      <header className="staff-top">
        <Link href="/staff" className="staff-brand">Pedi N Nails <span>Staff</span></Link>
        {user}
      </header>
      {nav}
      <div className="staff-body">{children}</div>
    </div>
  );
}

function SignIn({ supabase }: { supabase: SupabaseClient }) {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError("");
    const { error } = await supabase.auth.signInWithPassword({ email: loginToEmail(login), password });
    setBusy(false);
    if (error) setError("That ID and password don't match. Check the spelling, or ask the owner to reset it.");
  }
  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>Staff sign in</h2>
      <label>Staff ID or email<input autoComplete="username" autoCapitalize="none" required value={login} onChange={(e) => setLogin(e.target.value)} placeholder="e.g. linh" /></label>
      <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      {error && <p className="err">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}

export function ChangePassword({ supabase, first, onDone }: { supabase: SupabaseClient; first?: boolean; onDone?: () => void }) {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (a.length < 8) return setMsg({ ok: false, text: "Use at least 8 characters." });
    if (a !== b) return setMsg({ ok: false, text: "The two passwords don't match." });
    setBusy(true); setMsg(null);
    const { error } = await supabase.auth.updateUser({ password: a });
    if (!error) await supabase.rpc("mark_password_changed");
    setBusy(false);
    if (error) return setMsg({ ok: false, text: error.message });
    setA(""); setB("");
    setMsg({ ok: true, text: "Password changed." });
    onDone?.();
  }
  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>{first ? "Choose your own password" : "Change password"}</h2>
      {first && <p className="muted">You signed in with a temporary password. Pick a new one that only you know.</p>}
      <label>New password<input type="password" autoComplete="new-password" value={a} onChange={(e) => setA(e.target.value)} /></label>
      <label>New password again<input type="password" autoComplete="new-password" value={b} onChange={(e) => setB(e.target.value)} /></label>
      {msg && <p className={msg.ok ? "ok" : "err"}>{msg.text}</p>}
      <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save password"}</button>
    </form>
  );
}

/** Small shared bits */
export function Badge({ children, tone }: { children: ReactNode; tone?: "warn" | "ok" | "bad" | "info" }) {
  return <span className={"badge" + (tone ? " " + tone : "")}>{children}</span>;
}
