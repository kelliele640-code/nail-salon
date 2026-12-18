"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Badge, useStaff } from "@/components/staff/StaffApp";
import { addDays, SALON } from "@/lib/salon";
import {
  BOOKING_STATUS, EVENT_KINDS, prettyDate, prettyTime, salonDate, salonTime, salonToUtc, weekStart,
  type Booking, type CalendarEvent, type EventKind,
} from "@/lib/staff";

type Draft = { id?: string; title: string; kind: EventKind; date: string; start: string; end: string; staff_id: string; notes: string };
const blank = (date: string): Draft => ({ title: "", kind: "shift", date, start: "09:30", end: "17:30", staff_id: "", notes: "" });

export default function StaffCalendar() {
  const { supabase, profile, isAdmin, staff } = useStaff();
  const today = salonDate(new Date());
  const [monday, setMonday] = useState(weekStart(today));
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));

  const fetchWeek = useCallback(async () => {
    const sunday = addDays(monday, 6);
    return Promise.all([
      supabase.from("calendar_events").select("*")
        .lte("starts_at", salonToUtc(sunday, "23:59").toISOString())
        .gte("ends_at", salonToUtc(monday, "00:00").toISOString())
        .order("starts_at"),
      supabase.from("bookings").select("*").gte("appointment_date", monday).lte("appointment_date", sunday).order("appointment_time"),
    ]);
  }, [supabase, monday]);
  const show = useCallback(([e, b]: Awaited<ReturnType<typeof fetchWeek>>) => {
    setError(e.error?.message ?? b.error?.message ?? "");
    setEvents((e.data ?? []) as CalendarEvent[]);
    setBookings((b.data ?? []) as Booking[]);
  }, []);
  const load = useCallback(async () => show(await fetchWeek()), [fetchWeek, show]);
  useEffect(() => {
    let live = true;
    fetchWeek().then((r) => { if (live) show(r); });
    return () => { live = false; };
  }, [fetchWeek, show]);

  const who = (id: string | null) => staff.find((s) => s.id === id)?.display_name;
  const canEdit = (e: CalendarEvent) => isAdmin || e.created_by === profile.id;

  function edit(e: CalendarEvent) {
    setDraft({
      id: e.id, title: e.title, kind: e.kind, date: salonDate(e.starts_at), start: salonTime(e.starts_at),
      end: salonTime(e.ends_at), staff_id: e.staff_id ?? "", notes: e.notes ?? "",
    });
  }

  async function save(ev: FormEvent) {
    ev.preventDefault();
    if (!draft) return;
    if (draft.end < draft.start) return setError("The end time is before the start time.");
    setBusy(true);
    const row = {
      title: draft.title.trim(), kind: draft.kind,
      starts_at: salonToUtc(draft.date, draft.start).toISOString(),
      ends_at: salonToUtc(draft.date, draft.end).toISOString(),
      staff_id: draft.staff_id || null, notes: draft.notes.trim() || null,
    };
    const res = draft.id
      ? await supabase.from("calendar_events").update(row).eq("id", draft.id)
      : await supabase.from("calendar_events").insert(row);
    setBusy(false);
    if (res.error) return setError(res.error.message);
    setDraft(null); setError("");
    load();
  }

  async function remove() {
    if (!draft?.id || !confirm("Delete this from the calendar?")) return;
    const res = await supabase.from("calendar_events").delete().eq("id", draft.id);
    if (res.error) return setError(res.error.message);
    setDraft(null);
    load();
  }

  const original = draft?.id ? events.find((e) => e.id === draft.id) : undefined;
  const readOnly = !!original && !canEdit(original);

  return (
    <>
      <div className="row between">
        <h1>Calendar</h1>
        <div className="row">
          <button className="btn line small" onClick={() => setMonday(addDays(monday, -7))}>← Week</button>
          <button className="btn line small" onClick={() => setMonday(weekStart(today))}>This week</button>
          <button className="btn line small" onClick={() => setMonday(addDays(monday, 7))}>Week →</button>
          <button className="btn small" onClick={() => setDraft(blank(today >= monday && today <= days[6] ? today : monday))}>+ Add</button>
        </div>
      </div>
      <p className="muted">
        {prettyDate(monday, { month: "long", day: "numeric" })} – {prettyDate(days[6], { month: "long", day: "numeric", year: "numeric" })}.
        Online bookings show automatically; add shifts, walk-ins, meetings and time off here. Times are Toronto time.
      </p>
      {error && <p className="err">{error}</p>}

      {draft && (
        <form className="card" onSubmit={save}>
          <h2>{draft.id ? (readOnly ? "Details" : "Edit") : "Add to calendar"}</h2>
          <fieldset disabled={readOnly} style={{ border: 0, padding: 0, margin: 0 }}>
            <div className="row">
              <label style={{ flex: "2 1 220px" }}>What<input required maxLength={120} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="e.g. Linh shift, Walk-in gel mani" /></label>
              <label style={{ flex: "1 1 160px" }}>Type
                <select value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value as EventKind })}>
                  {Object.entries(EVENT_KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </label>
              <label style={{ flex: "1 1 160px" }}>Who
                <select value={draft.staff_id} onChange={(e) => setDraft({ ...draft, staff_id: e.target.value })}>
                  <option value="">Everyone / not set</option>
                  {staff.filter((s) => s.active).map((s) => <option key={s.id} value={s.id}>{s.display_name}</option>)}
                </select>
              </label>
            </div>
            <div className="row" style={{ marginTop: 12 }}>
              <label>Date<input type="date" required value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /></label>
              <label>From<input type="time" required step={900} value={draft.start} onChange={(e) => setDraft({ ...draft, start: e.target.value })} /></label>
              <label>To<input type="time" required step={900} value={draft.end} onChange={(e) => setDraft({ ...draft, end: e.target.value })} /></label>
            </div>
            <label style={{ marginTop: 12 }}>Notes<textarea value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} /></label>
          </fieldset>
          <div className="row">
            {!readOnly && <button className="btn" disabled={busy}>{busy ? "Saving…" : "Save"}</button>}
            <button type="button" className="btn line" onClick={() => setDraft(null)}>Close</button>
            {draft.id && !readOnly && <button type="button" className="btn danger" onClick={remove}>Delete</button>}
          </div>
          {readOnly && <p className="muted">Only the person who added this, or the owner, can change it.</p>}
        </form>
      )}

      <div className="week">
        {days.map((d) => {
          const [, open, close] = SALON.hours[new Date(d + "T12:00:00Z").getUTCDay()];
          const dayBookings = bookings.filter((b) => b.appointment_date === d);
          const dayEvents = events.filter((e) => salonDate(e.starts_at) <= d && salonDate(e.ends_at) >= d);
          const items = [
            ...dayBookings.map((b) => ({ t: b.appointment_time.slice(0, 5), node: (
              <Link key={"b" + b.id} href={"/staff/bookings#" + b.id} className={"ev booking" + (b.status === "cancelled" ? " cancelled" : "")} style={{ textDecoration: "none" }}>
                <b>{prettyTime(b.appointment_time.slice(0, 5))}</b> {b.first_name} · {b.services.map((s) => s.name).join(", ")}
                <small>{b.technician} · {BOOKING_STATUS[b.status]}</small>
              </Link>
            ) })),
            ...dayEvents.map((e) => ({ t: salonTime(e.starts_at), node: (
              <button key={"e" + e.id} type="button" className={"ev " + e.kind} onClick={() => edit(e)}>
                <b>{prettyTime(salonTime(e.starts_at))}–{prettyTime(salonTime(e.ends_at))}</b> {e.title}
                <small>{EVENT_KINDS[e.kind]}{who(e.staff_id) ? " · " + who(e.staff_id) : ""}</small>
              </button>
            ) })),
          ].sort((a, b) => a.t.localeCompare(b.t));
          return (
            <div key={d} className={"day" + (d === today ? " today" : "")}>
              <h3>{prettyDate(d)} {open ? <span>· {prettyTime(open)}–{prettyTime(close!)}</span> : <Badge>Closed</Badge>}</h3>
              {items.map((x) => x.node)}
              {items.length === 0 && <p className="muted" style={{ fontSize: 13 }}>Nothing yet</p>}
              <button className="link" style={{ fontSize: 13 }} onClick={() => setDraft(blank(d))}>+ add</button>
            </div>
          );
        })}
      </div>
    </>
  );
}
