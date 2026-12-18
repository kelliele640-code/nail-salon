"use client";

import { useCallback, useEffect, useState } from "react";
import { Badge, useStaff } from "@/components/staff/StaffApp";
import { addDays } from "@/lib/salon";
import { BOOKING_STATUS, prettyDate, prettyTime, salonDate, type Booking, type BookingStatus } from "@/lib/staff";

type View = "upcoming" | "requested" | "past";
const TONE: Partial<Record<BookingStatus, "warn" | "ok" | "bad" | "info">> = {
  requested: "warn", confirmed: "info", completed: "ok", cancelled: "bad", no_show: "bad",
};

export default function StaffBookings() {
  const { supabase } = useStaff();
  const today = salonDate(new Date());
  const [view, setView] = useState<View>("upcoming");
  const [rows, setRows] = useState<Booking[]>([]);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const fetchRows = useCallback(async () => {
    const base = supabase.from("bookings").select("*");
    const q = view === "past"
      ? base.lt("appointment_date", today).gte("appointment_date", addDays(today, -60))
        .order("appointment_date", { ascending: false }).order("appointment_time", { ascending: false })
      : (view === "requested" ? base.eq("status", "requested") : base)
        .gte("appointment_date", today).order("appointment_date").order("appointment_time");
    return q.limit(200);
  }, [supabase, view, today]);
  const show = useCallback(({ data, error }: { data: unknown[] | null; error: { message: string } | null }) => {
    setError(error?.message ?? "");
    setRows((data ?? []) as Booking[]);
  }, []);
  const load = useCallback(async () => show(await fetchRows()), [fetchRows, show]);
  useEffect(() => {
    let live = true;
    fetchRows().then((r) => { if (live) show(r); });
    return () => { live = false; };
  }, [fetchRows, show]);

  async function setStatus(b: Booking, status: BookingStatus) {
    if (status === b.status) return;
    const { error } = await supabase.from("bookings").update({ status }).eq("id", b.id);
    if (error) return setError(error.message);
    setNote(
      status === "completed" ? `Marked completed. Supplies for ${b.services.map((s) => s.name).join(", ")} were taken off the stock.`
      : b.status === "completed" ? "No longer completed, so the supplies it used were put back."
      : `Marked ${BOOKING_STATUS[status].toLowerCase()}.`,
    );
    load();
  }

  return (
    <>
      <h1>Bookings</h1>
      <p className="muted">Online booking requests. Confirm them with the client, then mark each one Completed after the visit so supplies come off the stock automatically.</p>
      <div className="row" style={{ marginBottom: 16 }}>
        {(["upcoming", "requested", "past"] as View[]).map((v) => (
          <button key={v} className={"btn small" + (v === view ? "" : " line")} onClick={() => setView(v)}>
            {v === "upcoming" ? "Upcoming" : v === "requested" ? "Waiting for a yes" : "Last 60 days"}
          </button>
        ))}
      </div>
      {error && <p className="err">{error}</p>}
      {note && <p className="ok">{note}</p>}
      {rows.length === 0 && <p className="muted">No bookings here.</p>}

      {rows.map((b) => (
        <div key={b.id} id={b.id} className="card">
          <div className="row between">
            <h3 style={{ margin: 0 }}>
              {prettyDate(b.appointment_date)} · {prettyTime(b.appointment_time.slice(0, 5))} · {b.first_name} {b.last_name ?? ""}
            </h3>
            <Badge tone={TONE[b.status]}>{BOOKING_STATUS[b.status]}</Badge>
          </div>
          <p style={{ margin: "6px 0" }}>
            {b.services.map((s) => s.name).join(", ")} · {b.duration_min} min · {b.total_is_from ? "from " : ""}${b.estimated_total} · with {b.technician}
          </p>
          <p className="muted" style={{ margin: "0 0 8px" }}>
            <a href={"tel:" + b.phone}>{b.phone}</a> · <a href={"mailto:" + b.email}>{b.email}</a>
            {b.notes ? <> · “{b.notes}”</> : null}
          </p>
          <div className="row">
            <label>Status
              <select value={b.status} onChange={(e) => setStatus(b, e.target.value as BookingStatus)}>
                {Object.entries(BOOKING_STATUS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            {b.status === "requested" && <button className="btn small" onClick={() => setStatus(b, "confirmed")}>Confirm</button>}
            {(b.status === "confirmed" || b.status === "requested") && b.appointment_date <= today &&
              <button className="btn small line" onClick={() => setStatus(b, "completed")}>Done: mark completed</button>}
          </div>
        </div>
      ))}
    </>
  );
}
