"use client";
import { useMutation } from "@apollo/client/react";
import { DELETE_PRODUCT } from "@/services/graphql/mutations.graphql";
import { auditStore } from "@/services/audit/auditStore";

interface DeleteProductData {
  deleteProduct: {
    deleteProductPayload: { productId: number; name: string } | null;
    errors: { message: string }[] | null;
  };
}

/**
 * Escenario D. Elimina un producto y refresca el catálogo. El id viaja como
 * argumento suelto (deleteProduct(id: Int!)), no dentro de un input object.
 * El error de negocio (ProductNotFoundError, P7) llega tipado en `errors`,
 * no como excepción de red.
 */
export function useDeleteProduct() {
  const [mutate, { loading, error }] = useMutation<DeleteProductData>(
    DELETE_PRODUCT,
    { refetchQueries: ["GetProducts"] }
  );

  return {
    deleteProduct: async (id: number) => {
      try {
        const { data } = await mutate({ variables: { id } });
        const typed = data?.deleteProduct?.errors?.[0]?.message ?? null;
        const deleted = data?.deleteProduct?.deleteProductPayload ?? null;
        if (typed) {
          auditStore.record("deleteProduct", "ERROR", `#${id}: ${typed}`);
        } else if (deleted) {
          auditStore.record("deleteProduct", "SUCCESS", `${deleted.name} eliminado (#${id})`);
        }
        return { deleted, typedError: typed };
      } catch (e) {
        auditStore.recordError("deleteProduct", (e as Error).message, `Falló #${id}`);
        throw e;
      }
    },
    loading,
    error: error?.message ?? null, // errores de red / autorización
  };
}
