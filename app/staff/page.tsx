"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge, useStaff } from "@/components/staff/StaffApp";
import {
  BOOKING_STATUS, prettyDate, prettyTime, qty, salonDate, salonTime, salonToUtc,
  type Booking, type CalendarEvent, type InventoryItem,
} from "@/lib/staff";

export default function StaffToday() {
  const { supabase, profile, staff } = useStaff();
  const today = salonDate(new Date());
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [low, setLow] = useState<InventoryItem[]>([]);
  const [requested, setRequested] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    const start = salonToUtc(today, "00:00").toISOString();
    const end = salonToUtc(today, "23:59").toISOString();
    Promise.all([
      supabase.from("bookings").select("*").eq("appointment_date", today).order("appointment_time"),
      supabase.from("calendar_events").select("*").lte("starts_at", end).gte("ends_at", start).order("starts_at"),
      supabase.from("inventory_status").select("*").eq("needs_reorder", true).order("name"),
      supabase.from("bookings").select("id", { count: "exact", head: true }).eq("status", "requested").gte("appointment_date", today),
    ]).then(([b, e, i, r]) => {
      const err = b.error ?? e.error ?? i.error ?? r.error;
      if (err) setError(err.message);
      setBookings((b.data ?? []) as Booking[]);
      setEvents((e.data ?? []) as CalendarEvent[]);
      setLow((i.data ?? []) as InventoryItem[]);
      setRequested(r.count ?? 0);
    });
  }, [supabase, today]);

  const who = (id: string | null) => staff.find((s) => s.id === id)?.display_name;
  const active = bookings.filter((b) => b.status !== "cancelled");

  return (
    <>
      <h1>Hi {profile.display_name}</h1>
      <p className="muted">{prettyDate(today, { weekday: "long", month: "long", day: "numeric" })}</p>
      {error && <p className="err">{error}</p>}

      <div className="grid">
        <div className="card"><div className="stat">{active.length}</div>bookings today</div>
        <div className="card"><div className="stat">{requested}</div>requests waiting for a yes · <Link href="/staff/bookings">review</Link></div>
        <div className="card"><div className="stat">{low.length}</div>supplies to reorder · <Link href="/staff/inventory">see list</Link></div>
      </div>

      <div className="grid">
        <section className="card">
          <h2>Today&apos;s bookings</h2>
          {active.length === 0 && <p className="muted">No bookings today.</p>}
          {active.map((b) => (
            <div key={b.id} className="row between" style={{ borderBottom: "1px solid var(--line)", padding: "6px 0" }}>
              <span><b>{prettyTime(b.appointment_time.slice(0, 5))}</b> {b.first_name} {b.last_name ?? ""} · {b.services.map((s) => s.name).join(", ")} · {b.technician}</span>
              <Badge tone={b.status === "requested" ? "warn" : b.status === "completed" ? "ok" : undefined}>{BOOKING_STATUS[b.status]}</Badge>
            </div>
          ))}
        </section>

        <section className="card">
          <h2>On the calendar</h2>
          {events.length === 0 && <p className="muted">Nothing else today.</p>}
          {events.map((e) => (
            <p key={e.id}><b>{prettyTime(salonTime(e.starts_at))}–{prettyTime(salonTime(e.ends_at))}</b> {e.title}{who(e.staff_id) ? " · " + who(e.staff_id) : ""}</p>
          ))}
          <Link className="btn line small" href="/staff/calendar">Open calendar</Link>
        </section>

        <section className="card">
          <h2>Running low</h2>
          {low.length === 0 && <p className="muted">Stock looks fine.</p>}
          {low.slice(0, 8).map((i) => (
            <p key={i.id}>{i.name}: {qty(i.on_hand)} {i.unit} left{i.suggested_order ? ` · order ${qty(i.suggested_order)}` : ""}</p>
          ))}
          <Link className="btn line small" href="/staff/inventory">Log services or restock</Link>
        </section>
      </div>
    </>
  );
}
