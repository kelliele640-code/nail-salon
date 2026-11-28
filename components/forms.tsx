"use client";

import { useState } from "react";

type State = { status: "idle" | "sending" | "sent" | "error"; error?: string };

/** POSTs JSON to one of the /api routes and tracks sending / sent / error. */
export function useSubmit(url: string) {
  const [state, setState] = useState<State>({ status: "idle" });
  const submit = async (data: Record<string, unknown>) => {
    setState({ status: "sending" });
    try {
      const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Something went wrong. Please try again, or call the salon.");
      setState({ status: "sent" });
      return true;
    } catch (e) {
      setState({ status: "error", error: e instanceof Error && e.message !== "Failed to fetch" ? e.message : "We couldn't reach the server. Check your connection and try again." });
      return false;
    }
  };
  return { ...state, sending: state.status === "sending", submit, setError: (error: string) => setState({ status: "error", error }) };
}

/** Spam trap: off-screen field that people never see or fill. */
export function Honeypot() {
  return (
    <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
      <label>Website <input name="website" type="text" tabIndex={-1} autoComplete="off" /></label>
    </div>
  );
}

export function FormError({ error }: { error?: string }) {
  if (!error) return null;
  return <p role="alert" className="border-l-2 border-closed pl-3 text-[.95rem] text-closed">{error}</p>;
}

export const field = (form: HTMLFormElement, name: string) => (form.elements.namedItem(name) as HTMLInputElement | null)?.value ?? "";
