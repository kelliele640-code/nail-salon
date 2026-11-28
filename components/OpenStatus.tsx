"use client";

import { useSyncExternalStore } from "react";
import { SALON, formatTime, openStatus, salonNow } from "@/lib/salon";

// Re-reads the clock every minute. The server snapshot is null, so the prerendered page shows "Checking hours…".
let cache: { key: number; value: ReturnType<typeof salonNow> } | null = null;
function getSnapshot() {
  const key = Math.floor(Date.now() / 60000);
  if (!cache || cache.key !== key) cache = { key, value: salonNow() };
  return cache.value;
}
function subscribe(cb: () => void) {
  const id = setInterval(cb, 30000);
  return () => clearInterval(id);
}
export const useSalonNow = () => useSyncExternalStore(subscribe, getSnapshot, () => null);

export function OpenStatus({ className = "status", as: Tag = "span" }: { className?: string; as?: "span" | "p" }) {
  const now = useSalonNow();
  if (!now) return <Tag className={className}>Checking hours…</Tag>;
  const s = openStatus(now.day, now.mins);
  return <Tag className={`${className} ${s.open ? "is-open" : "is-closed"}`}>{s.text}</Tag>;
}

export function HoursTable() {
  const now = useSalonNow();
  return (
    <table className="hours" aria-label="Opening hours">
      <tbody>
        {[1, 2, 3, 4, 5, 6, 0].map((d) => {
          const [name, open, close] = SALON.hours[d];
          const today = now?.day === d;
          return (
            <tr key={d} className={today ? "today" : ""}>
              <td>{name + (today ? " (today)" : "")}</td>
              <td>{open && close ? formatTime(open) + " – " + formatTime(close) : "Closed"}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
