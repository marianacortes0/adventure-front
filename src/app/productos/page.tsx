"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useProducts } from "@/hooks/useProducts";
import { ProductTable } from "@/components/products/ProductTable";
import { ProductFilters } from "@/components/products/ProductFilters";
import { InfiniteScroll } from "@/components/products/InfiniteScroll";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";

function ProductosCatalog() {
  // Búsqueda inicial desde la URL (?q= enviado por el buscador del Topbar).
  const initialSearch = useSearchParams().get("q") ?? "";
  const p = useProducts(initialSearch);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Product Catalog"
        subtitle="Catálogo con campo category resuelto vía DataLoader, búsqueda, filtro por categoría, orden por precio y scroll infinito (cursor Relay)."
        eyebrow={
          <>
            <Badge variant="teal" mono dot>
              Escenario A
            </Badge>
            <Badge variant="neutral" mono>
              DataLoader
            </Badge>
            <Badge variant="neutral" mono>
              Infinite Scroll
            </Badge>
          </>
        }
      />

      <ProductFilters
        search={p.search}
        onSearch={p.setSearch}
        orderDesc={p.orderDesc}
        onToggleOrder={p.toggleOrder}
        category={p.category}
        onCategory={p.setCategory}
      />

      {p.error && <ErrorBanner message={p.error} />}
      {p.loading ? <LoadingSpinner /> : <ProductTable products={p.products} />}

      {!p.loading && p.products.length > 0 && (
        <InfiniteScroll
          hasNext={p.hasNext}
          loadingMore={p.loadingMore}
          onLoadMore={p.loadMore}
        />
      )}
    </div>
  );
}

export default function ProductosPage() {
  // useSearchParams requiere un límite de Suspense.
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <ProductosCatalog />
    </Suspense>
  );
}
