"use client";

import { useEffect, useState } from "react";
import { SALON, addDays, findService, formatMinutes, formatPrice, formatTime, serviceKey, slotsFor, toMin } from "@/lib/salon";
import { getVisit, setVisit } from "@/lib/visit";
import { FormError, Honeypot, useSubmit } from "./forms";
import { useSalonNow } from "./OpenStatus";
import { Ph } from "./Placeholder";

const DAYS_SHOWN = 14;
const TAB_LABELS: Record<string, string> = { "nail-art": "Nail art", "add-ons": "Add-ons", kids: "Kids" };
const TAB_ORDER = ["manicures", "pedicures", "combos", "enhancements", "nail-art", "add-ons", "waxing", "kids"];
const TABS = [...SALON.menu].sort((a, b) => TAB_ORDER.indexOf(a.id) - TAB_ORDER.indexOf(b.id));
const STEPS = ["Services", "Technician", "Date & time", "Your details", "Confirm"];

const shortDay = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-CA", { weekday: "short", timeZone: "UTC" });
const longDate = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-CA", { weekday: "long", month: "short", day: "numeric", timeZone: "UTC" });
const monthYear = (iso: string) => new Date(iso + "T12:00:00Z").toLocaleDateString("en-CA", { month: "long", year: "numeric", timeZone: "UTC" });

export function BookingForm() {
  const now = useSalonNow();
  const [tab, setTab] = useState(SALON.menu[0].id);
  const [keys, setKeys] = useState<string[]>([]);
  const [tech, setTech] = useState("Any");
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [details, setDetails] = useState({ firstName: "", lastName: "", phone: "", email: "", notes: "" });
  const { status, sending, error, submit, setError } = useSubmit("/api/bookings");

  // Preselect from the services page ("Book these"), a team page link (?tech=) or the shade picker (?shade=).
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const visit = getVisit();
    /* eslint-disable react-hooks/set-state-in-effect -- one-time read of browser-only state after hydration */
    if (visit.length) { setKeys(visit); setTab(visit[0].split(":")[0]); }
    const t = q.get("tech");
    if (t && SALON.technicians.some((x) => x.name === t)) setTech(t);
    const shade = q.get("shade");
    if (shade && SALON.shades.some((s) => s[0] === shade)) setDetails((d) => ({ ...d, notes: d.notes || `Shade: ${shade}` }));
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const items = keys.map(findService).filter((it) => it !== null);
  const duration = items.reduce((s, it) => s + it.min, 0);
  const total = items.reduce((s, it) => s + it.price, 0);
  const anyFrom = items.some((it) => it.from);

  const days = now ? Array.from({ length: DAYS_SHOWN }, (_, i) => addDays(now.date, i)) : [];
  const isPast = (d: string, t: string) => !!now && d === now.date && toMin(t) <= now.mins;
  const slotsOn = (d: string) => slotsFor(d, duration);
  const dayAvailable = (d: string) => slotsOn(d).some((t) => !isPast(d, t));
  // A chosen time that no longer fits (services changed) counts as not chosen.
  const timeOk = date !== null && time !== null && slotsOn(date).includes(time) && !isPast(date, time);

  const set = (k: keyof typeof details) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setDetails((d) => ({ ...d, [k]: e.target.value }));
  const toggleKey = (k: string) => setKeys((ks) => (ks.includes(k) ? ks.filter((x) => x !== k) : [...ks, k]));

  const done = [items.length > 0, items.length > 0, timeOk, !!(details.firstName && details.phone && details.email)];
  const nowStep = done.indexOf(false) === -1 ? 4 : done.indexOf(false);

  if (status === "sent" && date && time) {
    return (
      <div className="panel summary" role="status" style={{ maxWidth: 720 }}>
        <p className="label">Request received</p>
        <h2>Thanks, {details.firstName}. We&apos;ll confirm shortly.</h2>
        <dl>
          <div><dt>Services</dt><dd>{items.map((it) => <span key={it.name}>{it.name}<br /></span>)}</dd></div>
          <div><dt>Technician</dt><dd>{tech === "Any" ? "No preference" : tech}</dd></div>
          <div><dt>Date</dt><dd>{longDate(date)}</dd></div>
          <div><dt>Time</dt><dd>{formatTime(time)}</dd></div>
        </dl>
        <p className="fine">We&apos;ve sent a copy to {details.email}. If that time is no longer free, we&apos;ll contact you with the closest alternative. To change anything, call {SALON.phoneDisplay}.</p>
      </div>
    );
  }

  return (
    <>
      <ol className="steps" aria-label="Booking steps">
        {STEPS.map((s, i) => (
          <li key={s} className={i === nowStep ? "now" : done[i] ? "done" : undefined} aria-current={i === nowStep ? "step" : undefined}>
            <span>{i + 1}</span>{s}
          </li>
        ))}
      </ol>
      <form
        className="booking relative"
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          if (!items.length) return setError("Please choose at least one service.");
          if (!date || !time || !timeOk) return setError("Please pick a date and time.");
          if (!details.firstName.trim()) return setError("Please enter your first name.");
          if (!details.phone.trim()) return setError("Please enter your mobile phone.");
          if (!details.email.trim()) return setError("Please enter your email so we can confirm.");
          const website = (e.currentTarget.elements.namedItem("website") as HTMLInputElement).value;
          if (await submit({ services: keys, technician: tech, date, time, ...details, website })) {
            setVisit([]);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        }}
      >
        <div className="booking-main">
          <div className="panel">
            <div className="panel-head"><div><p className="step-no">Step 1</p><h2>Choose your services</h2></div><span className="tag-pill">{items.length} selected</span></div>
            <div className="cat-tabs" role="tablist" aria-label="Service categories">
              {TABS.map((c) => (
                <button key={c.id} type="button" role="tab" aria-selected={tab === c.id} className={"chip-btn" + (tab === c.id ? " active" : "")} onClick={() => setTab(c.id)}>
                  {TAB_LABELS[c.id] ?? c.name}
                </button>
              ))}
            </div>
            <div role="tabpanel">
              {SALON.menu.find((c) => c.id === tab)!.items.map((it, i) => {
                const k = serviceKey(tab, i), on = keys.includes(k);
                return (
                  <button key={k} type="button" className={"opt" + (on ? " on" : "")} aria-pressed={on} onClick={() => toggleKey(k)}>
                    <span className="box" aria-hidden="true">{on ? "✓" : ""}</span>
                    <span><b>{it.name}</b><small>{formatMinutes(it.min)} · {it.desc}</small></span>
                    <span className="p">{formatPrice(it)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="panel">
            <div className="panel-head"><div><p className="step-no">Step 2</p><h2>Choose a technician</h2></div></div>
            <div className="techs">
              <button type="button" className={"tech" + (tech === "Any" ? " on" : "")} aria-pressed={tech === "Any"} onClick={() => setTech("Any")}>
                <Ph b1="#F6F1E8" b2="#DED3C2" style={{ display: "grid", placeItems: "center", fontFamily: "var(--f-display)", fontSize: "1.3rem", color: "var(--ink)" }}>Any</Ph>
                <b>No preference</b><small>First available</small>
              </button>
              {SALON.technicians.map((t) => (
                <button key={t.name} type="button" className={"tech" + (tech === t.name ? " on" : "")} aria-pressed={tech === t.name} onClick={() => setTech(t.name)}>
                  <Ph photo={t.portrait} alt="" sizes="56px" className="portrait" b1={t.b1} b2={t.b2} /><b>{t.name}</b><small>{t.focus}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="panel">
            <div className="panel-head">
              <div><p className="step-no">Step 3</p><h2>Pick a date and time</h2></div>
              <span className="tag-pill">{date ? monthYear(date) : now ? monthYear(now.date) : " "}</span>
            </div>
            <div className="days">
              {days.map((d) => {
                const ok = dayAvailable(d), on = d === date;
                return (
                  <button key={d} type="button" disabled={!ok} aria-pressed={on} aria-label={longDate(d) + (ok ? "" : ", unavailable")}
                    className={"day" + (on ? " on" : "") + (ok ? "" : " off")} onClick={() => { setDate(d); setTime(null); }}>
                    <small>{shortDay(d)}</small><b>{Number(d.slice(8))}</b>
                  </button>
                );
              })}
            </div>
            {date ? (
              <div className="slots">
                {slotsOn(date).map((t) => {
                  const past = isPast(date, t), on = timeOk && t === time;
                  return (
                    <button key={t} type="button" disabled={past} aria-pressed={on} className={"slot" + (on ? " on" : "") + (past ? " off" : "")} onClick={() => setTime(t)}>
                      {formatTime(t)}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p>{now ? "Choose a day to see times." : "Loading dates…"}</p>
            )}
          </div>

          <div className="panel">
            <div className="panel-head"><div><p className="step-no">Step 4</p><h2>Your details</h2></div></div>
            <div className="form-grid">
              <div className="field"><label htmlFor="b-first">First name</label><input id="b-first" type="text" autoComplete="given-name" maxLength={60} value={details.firstName} onChange={set("firstName")} /></div>
              <div className="field"><label htmlFor="b-last">Last name</label><input id="b-last" type="text" autoComplete="family-name" maxLength={60} value={details.lastName} onChange={set("lastName")} /></div>
              <div className="field"><label htmlFor="b-phone">Mobile phone</label><input id="b-phone" type="tel" autoComplete="tel" maxLength={30} value={details.phone} onChange={set("phone")} /></div>
              <div className="field"><label htmlFor="b-email">Email</label><input id="b-email" type="email" autoComplete="email" maxLength={254} value={details.email} onChange={set("email")} /></div>
              <div className="field full"><label htmlFor="b-notes">Notes for your technician</label><textarea id="b-notes" maxLength={1000} placeholder="Shade name, a design you like, allergies, or anything we should know" value={details.notes} onChange={set("notes")} /></div>
            </div>
          </div>
        </div>

        <aside className="panel summary" aria-label="Your appointment">
          <h2 style={{ fontSize: "1.9rem" }}>Your appointment</h2>
          <dl>
            <div><dt>Services</dt><dd>{items.length ? items.map((it) => <span key={it.name}>{it.name}<br /></span>) : "—"}</dd></div>
            <div><dt>Technician</dt><dd>{tech === "Any" ? "No preference" : tech}</dd></div>
            <div><dt>Date</dt><dd>{date ? longDate(date) : "—"}</dd></div>
            <div><dt>Time</dt><dd>{timeOk ? formatTime(time!) : "—"}</dd></div>
            <div><dt>Length</dt><dd>{duration ? "About " + formatMinutes(duration) : "—"}</dd></div>
          </dl>
          <div className="total"><span>Estimated total</span><b>{items.length ? (anyFrom ? "from $" : "$") + total : "$0"}</b></div>
          <Honeypot />
          <FormError error={error} />
          <button className="btn btn-solid" type="submit" disabled={sending}>{sending ? "Sending…" : "Confirm booking"}</button>
          <p className="fine">Free cancellation up to 24 hours before. You pay at the salon after your appointment.</p>
        </aside>
      </form>
    </>
  );
}
