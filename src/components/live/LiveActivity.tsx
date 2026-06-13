"use client";
import { useSubscription } from "@apollo/client/react";
import {
  ON_PRICE_CHANGED,
  ON_PRODUCT_ADDED,
} from "@/services/graphql/subscriptions.graphql";
import { liveStore } from "@/services/live/liveStore";

interface ProductPayload {
  productId: number;
  name: string;
  listPrice: number;
}

/**
 * Suscripción GLOBAL a los eventos del socket (Escenario C). Se monta una sola
 * vez en el layout, por lo que captura onProductAdded/onPriceChanged sin importar
 * en qué página estés, y los guarda en el liveStore (persistido). No renderiza UI.
 */
export function LiveActivity() {
  useSubscription<{ onProductAdded: ProductPayload }>(ON_PRODUCT_ADDED, {
    onData: ({ data }) =>
      data.data?.onProductAdded && liveStore.add("creado", data.data.onProductAdded),
  });
  useSubscription<{ onPriceChanged: ProductPayload }>(ON_PRICE_CHANGED, {
    onData: ({ data }) =>
      data.data?.onPriceChanged && liveStore.add("precio", data.data.onPriceChanged),
  });
  return null;
}
