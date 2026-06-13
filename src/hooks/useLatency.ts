"use client";
import { gql } from "@apollo/client";
import { useEffect, useState } from "react";
import { apolloClient } from "@/services/apollo/client";

// Query mínima: mide el round-trip real al backend GraphQL sin tocar datos.
const PING = gql`
  query LatencyPing {
    __typename
  }
`;

interface LatencyState {
  series: number[];
  current: number | null;
  avg: number | null;
  error: boolean;
}

/**
 * Latencia REAL del backend GraphQL: hace ping periódico (sin caché) y mide
 * el tiempo de ida y vuelta con performance.now(). Mantiene una serie rodante
 * para graficar. Reemplaza la onda decorativa anterior.
 */
export function useLatency(intervalMs = 3000, size = 24): LatencyState {
  const [series, setSeries] = useState<number[]>([]);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    const ping = async () => {
      const t0 = performance.now();
      try {
        await apolloClient.query({ query: PING, fetchPolicy: "no-cache" });
        if (!active) return;
        setError(false);
        setSeries((s) => [...s, performance.now() - t0].slice(-size));
      } catch {
        if (active) setError(true);
      }
    };
    ping();
    const id = setInterval(ping, intervalMs);
    return () => {
      active = false;
      clearInterval(id);
    };
  }, [intervalMs, size]);

  const current = series.length ? series[series.length - 1] : null;
  const avg = series.length
    ? series.reduce((a, b) => a + b, 0) / series.length
    : null;

  return { series, current, avg, error };
}
