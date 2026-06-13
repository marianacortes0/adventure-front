"use client";
import { useMutation } from "@apollo/client/react";
import { ADD_PRODUCT } from "@/services/graphql/mutations.graphql";
import { auditStore } from "@/services/audit/auditStore";

interface AddProductInput {
  name: string;
  productNumber: string;
  listPrice: number;
  productSubcategoryId?: number | null;
}

interface AddProductData {
  addProduct: {
    productPayload: {
      productId: number;
      name: string;
      listPrice: number;
    } | null;
  };
}

/** Escenario D. Crea un producto y refresca el catálogo. */
export function useAddProduct() {
  const [mutate, { loading, error, data }] = useMutation<AddProductData>(
    ADD_PRODUCT,
    { refetchQueries: ["GetProducts"] }
  );

  return {
    addProduct: async (input: AddProductInput) => {
      try {
        const res = await mutate({ variables: { input } });
        const created = res.data?.addProduct?.productPayload;
        if (created) {
          auditStore.record("addProduct", "SUCCESS", `${created.name} creado (#${created.productId})`);
        }
        return res;
      } catch (e) {
        auditStore.recordError("addProduct", (e as Error).message, `Falló: ${input.name}`);
        throw e;
      }
    },
    loading,
    error: error?.message ?? null, // incluye p.ej. "El precio no puede ser negativo" (P5)
    created: data?.addProduct?.productPayload ?? null, // ✔ payload anidado del SDL
  };
}
