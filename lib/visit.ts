"use client";

import { useSyncExternalStore } from "react";
import { findService } from "./salon";

/* Services picked with "+ Add" on the services page, kept in localStorage so the booking page can preselect them. */
const KEY = "pnn-visit";
const EMPTY: string[] = [];
const listeners = new Set<() => void>();
let cache: string[] | null = null;

function read(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v.filter((k) => typeof k === "string" && findService(k)) : EMPTY;
  } catch {
    return EMPTY;
  }
}

export function setVisit(keys: string[]) {
  cache = keys;
  try { localStorage.setItem(KEY, JSON.stringify(keys)); } catch {}
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => { if (e.key === KEY) { cache = null; cb(); } };
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(cb); window.removeEventListener("storage", onStorage); };
}

export const getVisit = () => (cache ??= read());
export const useVisit = () => useSyncExternalStore(subscribe, getVisit, () => EMPTY);
