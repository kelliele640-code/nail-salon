/* Staff back office (/staff): shared types and helpers. Safe to import from client components. */
import { SALON } from "@/lib/salon";

/** Staff sign in with a short ID like "linh". Supabase needs an email, so the ID becomes "linh@<this domain>".
 *  No mail is ever sent to these addresses: accounts are created already confirmed by scripts/staff-accounts.mjs. */
export const STAFF_LOGIN_DOMAIN = "staff.pedinnailshoward.com";
export const loginToEmail = (login: string) => {
  const v = login.trim().toLowerCase();
  return v.includes("@") ? v : `${v}@${STAFF_LOGIN_DOMAIN}`;
};

export type Role = "owner" | "admin" | "staff";
export type StaffProfile = {
  id: string; login_id: string; display_name: string; role: Role; active: boolean; must_change_password: boolean;
};
export const isAdminRole = (r?: Role) => r === "owner" || r === "admin";

export type BookingStatus = "requested" | "confirmed" | "cancelled" | "completed" | "no_show";
export type Booking = {
  id: string; created_at: string; status: BookingStatus; first_name: string; last_name: string | null;
  phone: string; email: string; notes: string | null; technician: string;
  services: { key: string; name: string; min: number; price: number; from?: boolean }[];
  appointment_date: string; appointment_time: string; duration_min: number; estimated_total: number; total_is_from: boolean;
};
export const BOOKING_STATUS: Record<BookingStatus, string> = {
  requested: "Requested", confirmed: "Confirmed", completed: "Completed", cancelled: "Cancelled", no_show: "No-show",
};

export type EventKind = "shift" | "appointment" | "meeting" | "time_off" | "reminder" | "other";
export const EVENT_KINDS: Record<EventKind, string> = {
  shift: "Shift", appointment: "Walk-in / phone booking", meeting: "Meeting", time_off: "Time off", reminder: "Reminder", other: "Other",
};
export type CalendarEvent = {
  id: string; created_by: string | null; title: string; kind: EventKind; starts_at: string; ends_at: string;
  staff_id: string | null; notes: string | null;
};

export type InventoryItem = {
  id: string; slug: string; name: string; category: string; unit: string; on_hand: number; reorder_point: number;
  par_level: number; pack_size: number; lead_time_days: number; supplier: string | null; cost_per_unit: number | null;
  notes: string | null; active: boolean;
  // from the inventory_status view
  daily_use_rounded?: number; days_left?: number | null; needs_reorder?: boolean; suggested_order?: number;
};
export type ServiceSupply = { service_key: string; item_id: string; qty: number };
export type ServiceLog = {
  id: string; created_at: string; service_key: string; service_name: string; clients: number; performed_at: string;
  booking_id: string | null; notes: string | null;
};
export type Movement = {
  id: string; created_at: string; item_id: string; delta: number; reason: "restock" | "use" | "adjust" | "service" | "undo"; note: string | null;
};

/** Every service on the menu, with the key bookings use ("<category id>:<position>"). */
export const ALL_SERVICES = SALON.menu.flatMap((cat) =>
  cat.items.map((it, i) => ({ key: cat.id + ":" + i, name: it.name, category: cat.name })),
);
export const serviceName = (key: string) => ALL_SERVICES.find((s) => s.key === key)?.name ?? key;

/* ---------- Time, always in the salon's time zone (America/Toronto), whatever the device is set to ---------- */

const TZ = SALON.timezone;
function partsIn(d: Date) {
  const p = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(d);
  const g = (t: string) => p.find((x) => x.type === t)?.value ?? "00";
  return { date: `${g("year")}-${g("month")}-${g("day")}`, time: `${g("hour")}:${g("minute")}` };
}
/** "2026-12-18" and "14:30" for an instant, in salon time. */
export const salonDate = (d: Date | string) => partsIn(new Date(d)).date;
export const salonTime = (d: Date | string) => partsIn(new Date(d)).time;

/** The instant for a salon-local date and time ("2026-12-18", "14:30"). Handles daylight saving. */
export function salonToUtc(date: string, time: string) {
  const asUtc = Date.parse(`${date}T${time}:00Z`);
  let guess = asUtc;
  for (let k = 0; k < 2; k++) {
    const p = partsIn(new Date(guess));
    const shown = Date.parse(`${p.date}T${p.time}:00Z`);
    guess += asUtc - shown;
  }
  return new Date(guess);
}

/** Monday of the week that contains an ISO date. */
export function weekStart(isoDate: string) {
  const d = new Date(isoDate + "T12:00:00Z");
  const back = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - back);
  return d.toISOString().slice(0, 10);
}
export function prettyDate(isoDate: string, opts: Intl.DateTimeFormatOptions = { weekday: "short", month: "short", day: "numeric" }) {
  return new Date(isoDate + "T12:00:00Z").toLocaleDateString("en-CA", { ...opts, timeZone: "UTC" });
}
export function prettyTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return (h % 12 || 12) + (m ? ":" + String(m).padStart(2, "0") : "") + (h >= 12 ? " pm" : " am");
}

/** Numbers like 0.25 or 12 without trailing zeros. */
export const qty = (n: number | string | null | undefined) => {
  const v = Number(n ?? 0);
  return Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100);
};
