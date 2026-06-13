"use client";
import { useQuery } from "@apollo/client/react";
import { useState } from "react";
import { GET_PRODUCTS } from "@/services/graphql/products.graphql";
import type { Product } from "@/types/api.types";
import { useDebounce } from "./useDebounce";

const PAGE_SIZE = 10;

interface ProductsData {
  products: {
    nodes: Product[];
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
  };
}

/**
 * Escenario A. Encapsula búsqueda (debounced), orden por precio y paginación
 * por cursor Relay. La page solo consume este contrato.
 */
export function useProducts() {
  const [search, setSearch] = useState("");
  const [orderDesc, setOrderDesc] = useState(true);
  // Pila de cursores para permitir "Anterior" (el primero es null = primera página).
  const [cursors, setCursors] = useState<(string | null)[]>([null]);

  const debouncedSearch = useDebounce(search);
  const after = cursors[cursors.length - 1];

  const { data, loading, error } = useQuery<ProductsData>(GET_PRODUCTS, {
    variables: {
      first: PAGE_SIZE,
      after,
      where: debouncedSearch ? { name: { contains: debouncedSearch } } : undefined,
      order: [{ listPrice: orderDesc ? "DESC" : "ASC" }],
    },
  });

  const pageInfo = data?.products?.pageInfo;

  return {
    products: data?.products?.nodes ?? [],
    loading,
    error: error?.message ?? null,
    search,
    setSearch: (s: string) => {
      setSearch(s);
      setCursors([null]); // toda nueva búsqueda reinicia la paginación
    },
    orderDesc,
    toggleOrder: () => {
      setOrderDesc((d) => !d);
      setCursors([null]);
    },
    hasNext: pageInfo?.hasNextPage ?? false,
    hasPrev: cursors.length > 1,
    next: () =>
      pageInfo?.endCursor &&
      setCursors((c) => [...c, pageInfo.endCursor]),
    prev: () => setCursors((c) => c.slice(0, -1)),
  };
}
