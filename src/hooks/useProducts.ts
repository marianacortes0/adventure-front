"use client";
import { useQuery } from "@apollo/client/react";
import { NetworkStatus } from "@apollo/client";
import { useState } from "react";
import { GET_PRODUCTS } from "@/services/graphql/products.graphql";
import type { Product } from "@/types/api.types";
import { useDebounce } from "./useDebounce";

const PAGE_SIZE = 12;

export const CATEGORIES = ["Bikes", "Components", "Clothing", "Accessories"] as const;
export type Category = (typeof CATEGORIES)[number];

interface ProductEdge {
  node: Product;
}
interface ProductsData {
  products: {
    edges: ProductEdge[];
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
  };
}

/**
 * Escenario A. Catálogo con scroll infinito (relayStylePagination en la caché),
 * búsqueda por nombre (debounced), filtro por categoría —resuelto server-side
 * navegando la relación productSubcategory → productCategory— y orden por precio.
 */
export function useProducts(initialSearch = "") {
  const [search, setSearch] = useState(initialSearch);
  const [orderDesc, setOrderDesc] = useState(true);
  const [category, setCategory] = useState<Category | null>(null);

  // Sincroniza con la búsqueda que llega por URL (?q= del Topbar) usando el
  // patrón de "ajustar estado en render" cuando cambia la prop derivada.
  const [prevInitial, setPrevInitial] = useState(initialSearch);
  if (initialSearch !== prevInitial) {
    setPrevInitial(initialSearch);
    setSearch(initialSearch);
  }

  const debouncedSearch = useDebounce(search);

  // `where` combina nombre (contains) y categoría (eq vía relación). undefined = sin filtro.
  const filters: Record<string, unknown> = {};
  if (debouncedSearch) filters.name = { contains: debouncedSearch };
  if (category) {
    filters.productSubcategory = { productCategory: { name: { eq: category } } };
  }
  const where = Object.keys(filters).length ? filters : undefined;

  const { data, loading, error, fetchMore, networkStatus } =
    useQuery<ProductsData>(GET_PRODUCTS, {
      variables: {
        first: PAGE_SIZE,
        where,
        order: [{ listPrice: orderDesc ? "DESC" : "ASC" }],
      },
      notifyOnNetworkStatusChange: true,
    });

  const pageInfo = data?.products?.pageInfo;
  const products = data?.products?.edges?.map((e) => e.node) ?? [];

  return {
    products,
    // Carga inicial / cambio de filtros (no el "cargar más").
    loading: loading && networkStatus !== NetworkStatus.fetchMore,
    loadingMore: networkStatus === NetworkStatus.fetchMore,
    error: error?.message ?? null,
    search,
    setSearch,
    orderDesc,
    toggleOrder: () => setOrderDesc((d) => !d),
    category,
    setCategory,
    hasNext: pageInfo?.hasNextPage ?? false,
    loadMore: () => {
      if (!pageInfo?.hasNextPage || !pageInfo.endCursor) return;
      fetchMore({ variables: { after: pageInfo.endCursor } });
    },
  };
}
