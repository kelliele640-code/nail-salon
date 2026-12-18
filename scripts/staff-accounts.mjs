// Create or update staff logins for the /staff back office.
//
//   node --env-file=.env.local scripts/staff-accounts.mjs staff.csv           create new logins, leave existing ones alone
//   node --env-file=.env.local scripts/staff-accounts.mjs staff.csv --reset   also set the CSV password on existing logins
//
// staff.csv (UTF-8, first line is the header; export it from the private Google Sheet as CSV):
//   name,login_id,password,role
//   Owner,owner,xxxxxxxxxxxx,owner
//   Linh,linh,xxxxxxxxxxxx,staff
//
// role is owner, admin or staff. login_id: letters, numbers, dot, dash or underscore; staff type it to sign in.
// Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY. Never commit the CSV: it holds passwords (*.csv is git-ignored).
// Everyone created or reset here must choose their own password the first time they sign in.
//
//   node --env-file=.env.local scripts/staff-accounts.mjs invite someone@gmail.com "Kelly" [staff|admin|owner]
// Invite by email instead: Supabase emails a link, the person opens it and picks their own password on
// /staff. No password is written anywhere. They sign in with that email address.

import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const DOMAIN = "staff.pedinnailshoward.com"; // keep in sync with STAFF_LOGIN_DOMAIN in lib/staff.ts
const [file, flag, ...rest] = process.argv.slice(2);
if (!file) { console.error("Usage: node --env-file=.env.local scripts/staff-accounts.mjs staff.csv [--reset]"); process.exit(1); }
const reset = flag === "--reset";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
if (!url || !key) { console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (e.g. in .env.local)."); process.exit(1); }
const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const SITE = process.env.SITE_URL || "https://pedinnailshoward.com";

if (file === "invite") {
  const email = (flag || "").trim().toLowerCase(), name = (rest[0] || "").trim(), role = (rest[1] || "staff").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || !name) { console.error('Usage: ... invite someone@gmail.com "Name" [staff|admin|owner]'); process.exit(1); }
  if (!["owner", "admin", "staff"].includes(role)) { console.error("role must be owner, admin or staff"); process.exit(1); }
  const { data, error } = await supabase.auth.admin.inviteUserByEmail(email, { redirectTo: `${SITE}/staff`, data: { name } });
  if (error) { console.error(`Could not invite ${email}: ${error.message}`); process.exit(1); }
  const { error: e2 } = await supabase.from("staff_profiles")
    .upsert({ id: data.user.id, login_id: email, display_name: name, role, active: true, must_change_password: true });
  if (e2) { console.error(`Invited ${email}, but the staff profile failed: ${e2.message}`); process.exit(1); }
  console.log(`Invited ${email} (${role}). They open the email link, choose a password on ${SITE}/staff, then sign in with this email.`);
  process.exit(0);
}

function parseCsv(text) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell); rows.push(row); row = []; cell = "";
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim()));
}

const [header, ...lines] = parseCsv(readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
const col = (name) => header.findIndex((h) => h.trim().toLowerCase().replace(/\s+/g, "_") === name);
const iName = col("name"), iLogin = col("login_id"), iPass = col("password"), iRole = col("role");
if ([iName, iLogin, iPass].some((i) => i < 0)) { console.error("The CSV needs the columns name, login_id, password (and role)."); process.exit(1); }

// Existing users, to find logins that are already there.
const existing = new Map();
for (let page = 1; ; page++) {
  const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
  if (error) throw error;
  for (const u of data.users) if (u.email) existing.set(u.email.toLowerCase(), u.id);
  if (data.users.length < 200) break;
}

let made = 0, updated = 0, skipped = 0;
for (const r of lines) {
  const name = r[iName]?.trim(), login = r[iLogin]?.trim().toLowerCase(), password = r[iPass]?.trim();
  const role = (iRole >= 0 && r[iRole]?.trim().toLowerCase()) || "staff";
  if (!name || !login || !password) { console.warn("Skipped a row with an empty name, login_id or password."); skipped++; continue; }
  if (!/^[a-z0-9._-]{2,40}$/.test(login)) { console.warn(`Skipped ${login}: use letters, numbers, dot, dash or underscore.`); skipped++; continue; }
  if (!["owner", "admin", "staff"].includes(role)) { console.warn(`Skipped ${login}: role must be owner, admin or staff.`); skipped++; continue; }
  if (password.length < 8) { console.warn(`Skipped ${login}: password must be at least 8 characters.`); skipped++; continue; }

  const email = `${login}@${DOMAIN}`;
  let id = existing.get(email);
  let fresh = false, action = "Kept";
  if (!id) {
    const { data, error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { name } });
    if (error) { console.error(`Could not create ${login}: ${error.message}`); skipped++; continue; }
    id = data.user.id; fresh = true; action = "Created"; made++;
  } else if (reset) {
    const { error } = await supabase.auth.admin.updateUserById(id, { password });
    if (error) { console.error(`Could not reset ${login}: ${error.message}`); skipped++; continue; }
    fresh = true; action = "Reset"; updated++;
  }

  const profile = { id, login_id: login, display_name: name, role, active: true, ...(fresh ? { must_change_password: true } : {}) };
  const { error } = await supabase.from("staff_profiles").upsert(profile);
  if (error) { console.error(`Login ${login} exists but its staff profile failed: ${error.message}`); continue; }
  console.log(`${action} ${login} (${role})`);
}
console.log(`Done: ${made} created, ${updated} reset, ${skipped} skipped.`);
