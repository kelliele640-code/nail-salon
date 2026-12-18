"use client";

import { Fragment, useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Badge, useStaff } from "@/components/staff/StaffApp";
import {
  ALL_SERVICES, prettyDate, prettyTime, qty, salonDate, salonTime, salonToUtc,
  type InventoryItem, type Movement, type ServiceLog, type ServiceSupply,
} from "@/lib/staff";

type Tab = "stock" | "reorder" | "log" | "usage" | "history";
const TABS: [Tab, string][] = [
  ["stock", "Stock"], ["reorder", "Reorder list"], ["log", "Log services"], ["usage", "Usage per service"], ["history", "History"],
];
const REASON: Record<Movement["reason"], string> = {
  restock: "Restock", use: "Used by hand", adjust: "Stock count", service: "Service", undo: "Undo",
};

export default function StaffInventory() {
  const { supabase, isAdmin } = useStaff();
  const [tab, setTab] = useState<Tab>("stock");
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [supplies, setSupplies] = useState<ServiceSupply[]>([]);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const fetchAll = useCallback(() => Promise.all([
    supabase.from("inventory_status").select("*").order("category").order("name"),
    supabase.from("service_supplies").select("*"),
  ]), [supabase]);
  const show = useCallback(([i, s]: Awaited<ReturnType<typeof fetchAll>>) => {
    setError(i.error?.message ?? s.error?.message ?? "");
    setItems((i.data ?? []) as InventoryItem[]);
    setSupplies((s.data ?? []) as ServiceSupply[]);
  }, []);
  const load = useCallback(async () => show(await fetchAll()), [fetchAll, show]);
  useEffect(() => {
    let live = true;
    fetchAll().then((r) => { if (live) show(r); });
    return () => { live = false; };
  }, [fetchAll, show]);

  const flash = (text: string) => { setNote(text); setError(""); };
  const fail = (text: string) => { setError(text); setNote(""); };
  const low = items.filter((i) => i.needs_reorder);

  return (
    <>
      <h1>Inventory</h1>
      <p className="muted">
        Stock goes down by itself when a booking is marked Completed or when you log services here, using each service&apos;s usage list.
        Restocks and counts are added by hand. {low.length > 0 && <b>{low.length} item{low.length > 1 ? "s" : ""} to reorder.</b>}
      </p>
      <div className="row" style={{ marginBottom: 16 }}>
        {TABS.map(([t, label]) => (
          <button key={t} className={"btn small" + (t === tab ? "" : " line")} onClick={() => { setTab(t); setNote(""); }}>
            {label}{t === "reorder" && low.length ? ` (${low.length})` : ""}
          </button>
        ))}
      </div>
      {error && <p className="err">{error}</p>}
      {note && <p className="ok">{note}</p>}

      {tab === "stock" && <Stock items={items} isAdmin={isAdmin} reload={load} flash={flash} fail={fail} />}
      {tab === "reorder" && <Reorder items={low} />}
      {tab === "log" && <LogServices items={items} supplies={supplies} isAdmin={isAdmin} reload={load} flash={flash} fail={fail} />}
      {tab === "usage" && <Usage items={items} supplies={supplies} isAdmin={isAdmin} reload={load} flash={flash} fail={fail} />}
      {tab === "history" && <History items={items} />}
    </>
  );
}

type Props = { items: InventoryItem[]; isAdmin: boolean; reload: () => void; flash: (t: string) => void; fail: (t: string) => void };

function status(i: InventoryItem) {
  if (Number(i.on_hand) <= 0) return <Badge tone="bad">Out</Badge>;
  if (i.needs_reorder) return <Badge tone="warn">Reorder</Badge>;
  return <Badge tone="ok">OK</Badge>;
}

/* ---------------- Stock ---------------- */
function Stock({ items, isAdmin, reload, flash, fail }: Props) {
  const { supabase } = useStaff();
  const [open, setOpen] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);

  async function move(item: InventoryItem, mode: "restock" | "use" | "adjust", amount: number, note: string) {
    const delta = mode === "adjust" ? amount - Number(item.on_hand) : mode === "use" ? -amount : amount;
    if (!delta) return flash("No change.");
    const { error } = await supabase.from("inventory_movements").insert({ item_id: item.id, delta, reason: mode, note: note || null });
    if (error) return fail(error.message);
    flash(`${item.name}: ${mode === "adjust" ? "counted " + qty(amount) : (delta > 0 ? "+" : "") + qty(delta)} ${item.unit}.`);
    setOpen(null);
    reload();
  }

  return (
    <div className="card">
      <div className="row between">
        <h2>Stock</h2>
        {isAdmin && <button className="btn small" onClick={() => setAdding(!adding)}>{adding ? "Close" : "+ New item"}</button>}
      </div>
      {adding && <ItemForm onDone={() => { setAdding(false); reload(); }} fail={fail} flash={flash} />}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Item</th><th className="num">On hand</th><th className="num">Reorder at</th>
              <th className="num">Use / day</th><th className="num">Days left</th><th>Status</th><th></th>
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <Fragment key={i.id}>
                <tr className={i.needs_reorder ? "low" : undefined}>
                  <td>{i.name}<br /><small className="muted">{i.category} · per {i.unit}</small></td>
                  <td className="num">{qty(i.on_hand)}</td>
                  <td className="num">{qty(i.reorder_point)}</td>
                  <td className="num">{i.daily_use_rounded ? qty(i.daily_use_rounded) : "–"}</td>
                  <td className="num">{i.days_left ?? "–"}</td>
                  <td>{status(i)}</td>
                  <td className="num"><button className="link" onClick={() => setOpen(open === i.id ? null : i.id)}>{open === i.id ? "Close" : "Update"}</button></td>
                </tr>
                {open === i.id && (
                  <tr>
                    <td colSpan={7}>
                      <MoveForm item={i} onMove={move} />
                      {isAdmin && <ItemForm item={i} onDone={() => { setOpen(null); reload(); }} fail={fail} flash={flash} />}
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      {items.length === 0 && <p className="muted">No items yet. Run supabase/staff.sql to add the starter list.</p>}
    </div>
  );
}

function MoveForm({ item, onMove }: { item: InventoryItem; onMove: (i: InventoryItem, m: "restock" | "use" | "adjust", a: number, n: string) => void }) {
  const [mode, setMode] = useState<"restock" | "use" | "adjust">("restock");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  function submit(e: FormEvent) {
    e.preventDefault();
    const a = Number(amount);
    if (!Number.isFinite(a) || a < 0 || (mode !== "adjust" && a === 0)) return;
    onMove(item, mode, a, note.trim());
  }
  return (
    <form className="row" onSubmit={submit} style={{ margin: "6px 0 12px" }}>
      <label>Change
        <select value={mode} onChange={(e) => setMode(e.target.value as typeof mode)}>
          <option value="restock">Restock: add</option>
          <option value="use">Used by hand: take off</option>
          <option value="adjust">Stock count: set to</option>
        </select>
      </label>
      <label>Amount ({item.unit})<input type="number" min={0} step="any" required value={amount} onChange={(e) => setAmount(e.target.value)} style={{ width: 110 }} /></label>
      <label>Note<input value={note} onChange={(e) => setNote(e.target.value)} placeholder="optional" /></label>
      <button className="btn small">Save</button>
    </form>
  );
}

const ITEM_FIELDS = [
  ["name", "Name", "text"], ["category", "Category", "text"], ["unit", "Unit (bottle, box, pair…)", "text"],
  ["reorder_point", "Warn at or below", "number"], ["par_level", "Fill back up to", "number"], ["pack_size", "Sold in packs of", "number"],
  ["lead_time_days", "Days to arrive", "number"], ["supplier", "Supplier", "text"], ["cost_per_unit", "Cost per unit ($)", "number"],
] as const;

function ItemForm({ item, onDone, fail, flash }: { item?: InventoryItem; onDone: () => void; fail: (t: string) => void; flash: (t: string) => void }) {
  const { supabase } = useStaff();
  const [v, setV] = useState<Record<string, string>>(() => {
    const out: Record<string, string> = { on_hand: "0" };
    for (const [k] of ITEM_FIELDS) out[k] = item ? String(item[k] ?? "") : k === "pack_size" ? "1" : k === "lead_time_days" ? "7" : k === "unit" ? "each" : "";
    out.notes = item?.notes ?? "";
    return out;
  });
  async function save(e: FormEvent) {
    e.preventDefault();
    const num = (k: string) => (v[k] === "" ? null : Number(v[k]));
    const row = {
      name: v.name.trim(), category: v.category.trim() || "General", unit: v.unit.trim() || "each",
      reorder_point: num("reorder_point") ?? 0, par_level: num("par_level") ?? 0, pack_size: num("pack_size") || 1,
      lead_time_days: num("lead_time_days") ?? 7, supplier: v.supplier.trim() || null, cost_per_unit: num("cost_per_unit"),
      notes: v.notes.trim() || null,
    };
    const res = item
      ? await supabase.from("inventory_items").update(row).eq("id", item.id)
      : await supabase.from("inventory_items").insert({
        ...row, on_hand: num("on_hand") ?? 0,
        slug: row.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Date.now().toString(36),
      });
    if (res.error) return fail(res.error.message);
    flash(item ? `${row.name} updated.` : `${row.name} added.`);
    onDone();
  }
  async function archive() {
    if (!item || !confirm(`Stop tracking ${item.name}? Its history is kept.`)) return;
    const { error } = await supabase.from("inventory_items").update({ active: false }).eq("id", item.id);
    if (error) return fail(error.message);
    flash(`${item.name} removed from the list.`);
    onDone();
  }
  return (
    <form onSubmit={save} style={{ borderTop: "1px solid var(--line)", paddingTop: 12, marginTop: 8 }}>
      <div className="row">
        {ITEM_FIELDS.map(([k, label, type]) => (
          <label key={k} style={{ flex: "1 1 150px" }}>{label}
            <input type={type} step={type === "number" ? "any" : undefined} min={type === "number" ? 0 : undefined}
              required={k === "name"} value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
          </label>
        ))}
        {!item && <label style={{ flex: "1 1 150px" }}>Starting stock<input type="number" min={0} step="any" value={v.on_hand} onChange={(e) => setV({ ...v, on_hand: e.target.value })} /></label>}
      </div>
      <label style={{ marginTop: 10 }}>Notes<input value={v.notes} onChange={(e) => setV({ ...v, notes: e.target.value })} /></label>
      <div className="row">
        <button className="btn small">{item ? "Save item details" : "Add item"}</button>
        {item && <button type="button" className="btn small danger" onClick={archive}>Stop tracking</button>}
      </div>
    </form>
  );
}

/* ---------------- Reorder ---------------- */
function Reorder({ items }: { items: InventoryItem[] }) {
  const [copied, setCopied] = useState(false);
  const total = items.reduce((t, i) => t + (i.cost_per_unit ? Number(i.cost_per_unit) * Number(i.suggested_order ?? 0) : 0), 0);
  const text = items.map((i) => `${i.name}: ${qty(i.suggested_order)} ${i.unit}${i.supplier ? ` (${i.supplier})` : ""}`).join("\n");
  async function copy() {
    await navigator.clipboard.writeText("Pedi N Nails order\n" + text);
    setCopied(true);
  }
  return (
    <div className="card">
      <div className="row between">
        <h2>Reorder list</h2>
        {items.length > 0 && <button className="btn small line" onClick={copy}>{copied ? "Copied" : "Copy list"}</button>}
      </div>
      <p className="muted">
        Suggested amounts cover the time an order takes to arrive plus three weeks of use, based on the last 30 days, and never less than the
        &quot;fill back up to&quot; level. They round up to the pack size.
      </p>
      {items.length === 0 ? <p>Nothing to reorder right now.</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Item</th><th className="num">On hand</th><th className="num">Days left</th><th className="num">Order</th><th>Supplier</th></tr></thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id}>
                  <td>{i.name}</td><td className="num">{qty(i.on_hand)} {i.unit}</td><td className="num">{i.days_left ?? "–"}</td>
                  <td className="num"><b>{qty(i.suggested_order)}</b> {i.unit}</td><td>{i.supplier ?? "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {total > 0 && <p style={{ marginTop: 10 }}>Estimated cost: <b>${total.toFixed(2)}</b> (items with a cost filled in)</p>}
    </div>
  );
}

/* ---------------- Log services ---------------- */
function LogServices({ items, supplies, isAdmin, reload, flash, fail }: Props & { supplies: ServiceSupply[] }) {
  const { supabase } = useStaff();
  const today = salonDate(new Date());
  const [key, setKey] = useState(ALL_SERVICES[0].key);
  const [clients, setClients] = useState("1");
  const [date, setDate] = useState(today);
  const [logs, setLogs] = useState<ServiceLog[]>([]);
  const [busy, setBusy] = useState(false);

  const fetchLogs = useCallback(async () => {
    const { data } = await supabase.from("service_logs").select("*").order("performed_at", { ascending: false }).limit(30);
    return (data ?? []) as ServiceLog[];
  }, [supabase]);
  const loadLogs = useCallback(async () => setLogs(await fetchLogs()), [fetchLogs]);
  useEffect(() => {
    let live = true;
    fetchLogs().then((r) => { if (live) setLogs(r); });
    return () => { live = false; };
  }, [fetchLogs]);

  const n = Math.max(1, Math.floor(Number(clients) || 1));
  const recipe = supplies.filter((s) => s.service_key === key);
  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    const svc = ALL_SERVICES.find((s) => s.key === key)!;
    const performed_at = date === today ? new Date().toISOString() : salonToUtc(date, "12:00").toISOString();
    const { error } = await supabase.from("service_logs").insert({ service_key: key, service_name: svc.name, clients: n, performed_at });
    setBusy(false);
    if (error) return fail(error.message);
    flash(`Logged ${svc.name} x ${n}. ${recipe.length ? "Supplies taken off the stock." : "This service has no usage list yet, so nothing was taken off."}`);
    setClients("1");
    reload(); loadLogs();
  }

  async function undo(log: ServiceLog) {
    if (!confirm(`Undo "${log.service_name} x ${log.clients}"? The supplies go back on the stock.`)) return;
    const { error } = await supabase.from("service_logs").delete().eq("id", log.id);
    if (error) return fail(error.message);
    flash("Undone. Supplies put back.");
    reload(); loadLogs();
  }

  return (
    <>
      <form className="card" onSubmit={submit}>
        <h2>Log services done</h2>
        <p className="muted">For walk-ins and phone bookings. Online bookings come off the stock when you mark them Completed, so don&apos;t log those again.</p>
        <div className="row">
          <label style={{ flex: "2 1 240px" }}>Service
            <select value={key} onChange={(e) => setKey(e.target.value)}>
              {ALL_SERVICES.map((s) => <option key={s.key} value={s.key}>{s.category}: {s.name}</option>)}
            </select>
          </label>
          <label>Clients<input type="number" min={1} max={100} value={clients} onChange={(e) => setClients(e.target.value)} style={{ width: 90 }} /></label>
          <label>Date<input type="date" max={today} value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <button className="btn" disabled={busy}>{busy ? "Saving…" : "Log it"}</button>
        </div>
        <p style={{ marginTop: 12, marginBottom: 0 }}>
          {recipe.length === 0 ? <span className="muted">No usage list for this service yet (see Usage per service).</span> : (
            <>Takes off: {recipe.map((r) => {
              const it = byId.get(r.item_id);
              return it ? `${qty(Number(r.qty) * n)} ${it.unit} ${it.name}` : null;
            }).filter(Boolean).join(" · ")}</>
          )}
        </p>
      </form>

      <div className="card">
        <h2>Recently logged</h2>
        {logs.length === 0 && <p className="muted">Nothing logged yet.</p>}
        <div className="table-wrap">
          <table>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td>{prettyDate(salonDate(l.performed_at))} {prettyTime(salonTime(l.performed_at))}</td>
                  <td>{l.service_name} x {l.clients}</td>
                  <td>{l.booking_id ? <Badge tone="info">Booking</Badge> : <Badge>Logged</Badge>}</td>
                  <td className="num">{isAdmin && !l.booking_id && <button className="link" onClick={() => undo(l)}>Undo</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

/* ---------------- Usage per service ---------------- */
function Usage({ items, supplies, isAdmin, reload, flash, fail }: Props & { supplies: ServiceSupply[] }) {
  const { supabase } = useStaff();
  const [key, setKey] = useState(ALL_SERVICES[0].key);
  const current = useMemo(() => {
    const m: Record<string, string> = {};
    for (const s of supplies) if (s.service_key === key) m[s.item_id] = String(Number(s.qty));
    return m;
  }, [supplies, key]);
  const [edits, setEdits] = useState<{ key: string; v: Record<string, string> } | null>(null);
  const values = edits?.key === key ? edits.v : current;
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    const upserts = Object.entries(values).filter(([, v]) => Number(v) > 0).map(([item_id, v]) => ({ service_key: key, item_id, qty: Number(v) }));
    const removed = Object.keys(current).filter((id) => !(Number(values[id]) > 0));
    const a = upserts.length ? await supabase.from("service_supplies").upsert(upserts) : { error: null };
    const b = removed.length ? await supabase.from("service_supplies").delete().eq("service_key", key).in("item_id", removed) : { error: null };
    setBusy(false);
    if (a.error || b.error) return fail((a.error ?? b.error)!.message);
    setEdits(null);
    flash("Usage saved. New services logged from now on use these amounts.");
    reload();
  }

  return (
    <div className="card">
      <h2>Usage per service</h2>
      <p className="muted">How much one client uses of each supply. The starter amounts are rough examples: please check them with the team.</p>
      <label style={{ maxWidth: 420 }}>Service
        <select value={key} onChange={(e) => setKey(e.target.value)}>
          {ALL_SERVICES.map((s) => <option key={s.key} value={s.key}>{s.category}: {s.name}</option>)}
        </select>
      </label>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Supply</th><th className="num">Per client</th></tr></thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id} style={Number(values[i.id]) > 0 ? undefined : { opacity: 0.6 }}>
                <td>{i.name}</td>
                <td className="num">
                  <input type="number" min={0} step="any" disabled={!isAdmin} value={values[i.id] ?? ""} placeholder="0"
                    onChange={(e) => setEdits({ key, v: { ...values, [i.id]: e.target.value } })} style={{ width: 90 }} /> {i.unit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {isAdmin ? <button className="btn" style={{ marginTop: 12 }} disabled={busy || !edits} onClick={save}>{busy ? "Saving…" : "Save usage"}</button>
        : <p className="muted">Only the owner or an admin can change these.</p>}
    </div>
  );
}

/* ---------------- History ---------------- */
function History({ items }: { items: InventoryItem[] }) {
  const { supabase, staff } = useStaff();
  const [rows, setRows] = useState<(Movement & { created_by: string | null })[]>([]);
  const [item, setItem] = useState("");
  useEffect(() => {
    const base = supabase.from("inventory_movements").select("*");
    (item ? base.eq("item_id", item) : base).order("created_at", { ascending: false }).limit(100)
      .then(({ data }) => setRows((data ?? []) as (Movement & { created_by: string | null })[]));
  }, [supabase, item]);
  const name = (id: string) => items.find((i) => i.id === id);
  return (
    <div className="card">
      <div className="row between">
        <h2>History</h2>
        <select value={item} onChange={(e) => setItem(e.target.value)}>
          <option value="">All items</option>
          {items.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
        </select>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>When</th><th>Item</th><th className="num">Change</th><th>Why</th><th>By</th></tr></thead>
          <tbody>
            {rows.map((m) => (
              <tr key={m.id}>
                <td>{prettyDate(salonDate(m.created_at))} {prettyTime(salonTime(m.created_at))}</td>
                <td>{name(m.item_id)?.name ?? "(removed item)"}</td>
                <td className="num">{m.delta > 0 ? "+" : ""}{qty(m.delta)} {name(m.item_id)?.unit ?? ""}</td>
                <td>{REASON[m.reason]}{m.note ? ": " + m.note : ""}</td>
                <td>{staff.find((s) => s.id === m.created_by)?.display_name ?? "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && <p className="muted">No changes yet.</p>}
    </div>
  );
}
