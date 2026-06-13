"use client";
import { useSyncExternalStore } from "react";

export type AuditStatus = "SUCCESS" | "DENIED" | "ERROR";

export interface AuditEntry {
  op: string; // addProduct | updatePrice | deleteProduct
  status: AuditStatus;
  detail: string;
  at: string; // hora local
  ts: number;
}

// Store externo (singleton) con las mutaciones REALES ejecutadas en la sesión.
// No hay audit log en el backend, así que se construye en cliente a partir de
// los resultados verdaderos de cada mutación.
let entries: AuditEntry[] = [];
const listeners = new Set<() => void>();

/** Clasifica un mensaje de error: rechazo por permisos (DENIED) vs fallo (ERROR). */
function classify(message: string): AuditStatus {
  return /authoriz|autoriz|AUTH|forbidden|denied|rol|role/i.test(message)
    ? "DENIED"
    : "ERROR";
}

export const auditStore = {
  record(op: string, status: AuditStatus, detail: string) {
    entries = [
      { op, status, detail, at: new Date().toLocaleTimeString(), ts: Date.now() },
      ...entries,
    ].slice(0, 50);
    listeners.forEach((l) => l());
  },
  /** Registra el resultado de una mutación clasificando el error automáticamente. */
  recordError(op: string, message: string, detail?: string) {
    const status = classify(message);
    auditStore.record(op, status, detail ?? message);
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  getSnapshot: () => entries,
};

const EMPTY: AuditEntry[] = [];

/** Suscribe un componente al log de auditoría de la sesión. */
export function useAuditLog(): AuditEntry[] {
  return useSyncExternalStore(
    auditStore.subscribe,
    auditStore.getSnapshot,
    () => EMPTY // snapshot de servidor (SSR): vacío
  );
}
