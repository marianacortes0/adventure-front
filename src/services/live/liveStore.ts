"use client";
import { useSyncExternalStore } from "react";
import type { LiveEvent } from "@/types/api.types";

// Buffer de eventos en vivo, persistido en localStorage para que el historial
// reciente sobreviva a recargas y navegación, y se comparta entre pestañas.
// Lo llena la suscripción GLOBAL (LiveActivity, montada en el layout), por eso
// los eventos se capturan estés en la página que estés.

const KEY = "aw_live_events";
const MAX = 50;
const WINDOW_MS = 60_000;

export interface StoredEvent extends LiveEvent {
  ts: number;
}

function load(): StoredEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as StoredEvent[]) : [];
  } catch {
    return [];
  }
}

let events: StoredEvent[] = load();
let times: number[] = []; // marcas de tiempo recientes (throughput, no persistido)
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

// Sincroniza entre pestañas: si otra pestaña reescribe el buffer, lo adoptamos.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) {
      events = load();
      emit();
    }
  });
}

export const liveStore = {
  add(kind: LiveEvent["kind"], p: { productId: number; name: string; listPrice: number }) {
    const now = Date.now();
    const ev: StoredEvent = {
      kind,
      productId: p.productId,
      name: p.name,
      listPrice: p.listPrice,
      at: new Date().toLocaleTimeString(),
      ts: now,
    };
    events = [ev, ...events].slice(0, MAX);
    times = [...times, now].filter((t) => now - t < WINDOW_MS);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(KEY, JSON.stringify(events));
    }
    emit();
  },
  clear() {
    events = [];
    times = [];
    if (typeof window !== "undefined") window.localStorage.removeItem(KEY);
    emit();
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  getEvents: () => events,
  getPerMin: () => times.length,
};

const EMPTY: StoredEvent[] = [];

/** Eventos en vivo (persistidos) para la UI. */
export function useLiveEvents(): StoredEvent[] {
  return useSyncExternalStore(liveStore.subscribe, liveStore.getEvents, () => EMPTY);
}

/** Throughput real: eventos recibidos en los últimos 60s. */
export function useLivePerMin(): number {
  return useSyncExternalStore(liveStore.subscribe, liveStore.getPerMin, () => 0);
}
