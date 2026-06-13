"use client";
import { useMutation } from "@apollo/client/react";
import { UPDATE_PRICE } from "@/services/graphql/mutations.graphql";
import { auditStore } from "@/services/audit/auditStore";
import type { Product } from "@/types/api.types";

interface UpdatePriceData {
  updatePrice: {
    product: Product | null;
    errors: { message: string }[] | null;
  };
}

/**
 * Escenario D. Dos trampas del SDL: las variables van DENTRO de un input object
 * (UpdatePriceInput) y el error de negocio viene tipado en `errors`
 * (ProductNotFoundError, caso P7), no como excepción de red.
 */
export function useUpdatePrice() {
  const [mutate, { loading, error, data }] = useMutation<UpdatePriceData>(
    UPDATE_PRICE,
    { refetchQueries: ["GetProducts"] }
  );

  return {
    updatePrice: async (id: number, newPrice: number) => {
      try {
        const res = await mutate({ variables: { input: { id, newPrice } } }); // ✔ UpdatePriceInput
        const typed = res.data?.updatePrice?.errors?.[0]?.message;
        if (typed) {
          auditStore.record("updatePrice", "ERROR", `#${id}: ${typed}`);
        } else if (res.data?.updatePrice?.product) {
          auditStore.record("updatePrice", "SUCCESS", `#${id} → ${newPrice}`);
        }
        return res;
      } catch (e) {
        auditStore.recordError("updatePrice", (e as Error).message, `Falló #${id}`);
        throw e;
      }
    },
    loading,
    error: error?.message ?? null, // errores de red / autorización
    typedError: data?.updatePrice?.errors?.[0]?.message ?? null, // ProductNotFoundError
    updated: data?.updatePrice?.product ?? null,
  };
}
