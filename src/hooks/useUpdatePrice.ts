"use client";
import { useMutation } from "@apollo/client/react";
import { UPDATE_PRICE } from "@/services/graphql/mutations.graphql";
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
    updatePrice: (id: number, newPrice: number) =>
      mutate({ variables: { input: { id, newPrice } } }), // ✔ UpdatePriceInput
    loading,
    error: error?.message ?? null, // errores de red / autorización
    typedError: data?.updatePrice?.errors?.[0]?.message ?? null, // ProductNotFoundError
    updated: data?.updatePrice?.product ?? null,
  };
}
