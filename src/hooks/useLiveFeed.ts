"use client";
import { useSyncExternalStore } from "react";
import { socketStore } from "@/services/apollo/client";
import { useLiveEvents, useLivePerMin } from "@/services/live/liveStore";

/**
 * Escenario C. Lee los eventos en vivo del liveStore (poblado por la suscripción
 * GLOBAL `LiveActivity`) + el estado real del socket. Los eventos persisten y se
 * comparten entre pestañas, así que el feed muestra el historial reciente aunque
 * no estuvieras en /tiempo-real cuando ocurrieron.
 */
export function useLiveFeed() {
  const events = useLiveEvents();
  const perMin = useLivePerMin();

  const socketStatus = useSyncExternalStore(
    socketStore.subscribe,
    socketStore.getStatus,
    () => "connecting" as const
  );
  const socketError = useSyncExternalStore(
    socketStore.subscribe,
    socketStore.getError,
    () => null
  );
  const connected = socketStatus === "connected";

  return {
    events,
    connected,
    error: socketError,
    total: events.length, // eventos en el buffer reciente
    perMin, // eventos en los últimos 60s
    channels: connected ? 2 : 0, // onProductAdded + onPriceChanged
  };
}
