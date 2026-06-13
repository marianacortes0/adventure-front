"use client";
import { useSubscription } from "@apollo/client/react";
import { useState } from "react";
import {
  ON_PRICE_CHANGED,
  ON_PRODUCT_ADDED,
} from "@/services/graphql/subscriptions.graphql";
import type { LiveEvent } from "@/types/api.types";

interface ProductPayload {
  productId: number;
  name: string;
  listPrice: number;
}

/** Escenario C. Acumula los últimos 50 eventos de creación y cambio de precio. */
export function useLiveFeed() {
  const [events, setEvents] = useState<LiveEvent[]>([]);

  const push = (kind: LiveEvent["kind"], p: ProductPayload) =>
    setEvents((prev) =>
      [
        { kind, ...p, at: new Date().toLocaleTimeString() },
        ...prev,
      ].slice(0, 50)
    );

  const added = useSubscription<{ onProductAdded: ProductPayload }>(
    ON_PRODUCT_ADDED,
    {
      onData: ({ data }) =>
        data.data?.onProductAdded && push("creado", data.data.onProductAdded),
    }
  );

  const priced = useSubscription<{ onPriceChanged: ProductPayload }>(
    ON_PRICE_CHANGED,
    {
      onData: ({ data }) =>
        data.data?.onPriceChanged && push("precio", data.data.onPriceChanged),
    }
  );

  return {
    events,
    connected: !added.error && !priced.error,
    error: added.error?.message ?? priced.error?.message ?? null,
  };
}
