"use client";
import { useProducts } from "@/hooks/useProducts";
import { ProductTable } from "@/components/products/ProductTable";
import { ProductFilters } from "@/components/products/ProductFilters";
import { Pagination } from "@/components/products/Pagination";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/Badge";

export default function ProductosPage() {
  const p = useProducts();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Product Catalog"
        subtitle="Catálogo con campo category resuelto vía DataLoader, búsqueda, orden por precio y paginación por cursor (Relay)."
        eyebrow={
          <>
            <Badge variant="teal" mono dot>
              Escenario A
            </Badge>
            <Badge variant="neutral" mono>
              DataLoader
            </Badge>
            <Badge variant="neutral" mono>
              Cursor Pagination
            </Badge>
          </>
        }
      />

      <ProductFilters
        search={p.search}
        onSearch={p.setSearch}
        orderDesc={p.orderDesc}
        onToggleOrder={p.toggleOrder}
      />

      {p.error && <ErrorBanner message={p.error} />}
      {p.loading ? <LoadingSpinner /> : <ProductTable products={p.products} />}

      <Pagination
        hasNext={p.hasNext}
        hasPrev={p.hasPrev}
        onNext={p.next}
        onPrev={p.prev}
      />
    </div>
  );
}
