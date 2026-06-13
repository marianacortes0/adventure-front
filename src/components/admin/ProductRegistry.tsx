import type { Product } from "@/types/api.types";
import { Card } from "@/components/ui/Card";
import { buttonStyle } from "@/components/ui/Button";
import { fieldClass } from "@/components/ui/Field";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import {
  IconSearch,
  IconExport,
  IconEdit,
  IconTrash,
  IconChip,
} from "@/components/ui/icons";

interface ProductRegistryProps {
  products: Product[];
  search: string;
  onSearch: (v: string) => void;
  loading: boolean;
  error: string | null;
}

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "USD",
});

const SYNC = ["2 mins ago", "14 mins ago", "45 mins ago", "1 hr ago", "3 hrs ago"];

// Metadatos decorativos deterministas (no existen en la API → derivados del ID).
function schemaId(p: Product): string {
  const letters = (p.name.replace(/[^A-Za-z]/g, "").slice(0, 2) || "XX").toUpperCase();
  return `AW-${String(p.productID % 10000).padStart(4, "0")}-${letters}`;
}

function inventory(p: Product): { label: string; tone: string } {
  const n = ((p.productID * 37) % 2400) + 8;
  const label = `${n.toLocaleString("es-CO")} Units`;
  if (n < 80) return { label, tone: "text-coral bg-coral/12 ring-coral/30" };
  if (n < 600) return { label, tone: "text-amber bg-amber/12 ring-amber/30" };
  return { label, tone: "text-leaf bg-leaf/12 ring-leaf/30" };
}

const TH = "px-4 py-3 font-mono text-[0.65rem] uppercase tracking-wider text-mute";

/**
 * "Product Registry" del panel admin. Datos reales (Escenario A) con metadatos
 * decorativos (schema id, inventario, last sync) derivados de forma determinista.
 */
export function ProductRegistry({
  products,
  search,
  onSearch,
  loading,
  error,
}: ProductRegistryProps) {
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="font-display text-lg font-bold text-ink">
          Product Registry
        </h2>
        <div className="flex items-center gap-2">
          <label className="relative flex items-center">
            <IconSearch className="pointer-events-none absolute left-3 text-base text-mute" />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Filtrar nodos…"
              aria-label="Filtrar productos"
              className={`${fieldClass} w-44 py-2 pl-9`}
            />
          </label>
          <button type="button" className={buttonStyle.outline}>
            <IconExport className="text-base" />
            Export
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4">
          <ErrorBanner message={error} />
        </div>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : products.length === 0 ? (
        <p className="py-10 text-center text-sm text-haze">
          No hay productos para el filtro actual.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-line text-left">
                <th className={TH}>Product Node</th>
                <th className={TH}>Schema ID</th>
                <th className={TH}>Inventory</th>
                <th className={`${TH} text-right`}>Price (USD)</th>
                <th className={TH}>Last Sync</th>
                <th className={`${TH} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p, i) => {
                const inv = inventory(p);
                return (
                  <tr
                    key={p.productID}
                    className="border-b border-line/60 transition-colors last:border-0 hover:bg-panel-2/60"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-panel-2 text-base text-mint ring-1 ring-line">
                          <IconChip />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-ink">
                            {p.name}
                          </p>
                          {p.category && (
                            <p className="truncate text-xs text-mute">
                              {p.category}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-haze">
                      {schemaId(p)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-md px-2 py-1 font-mono text-[0.7rem] font-medium ring-1 ring-inset ${inv.tone}`}
                      >
                        {inv.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular text-ink">
                      {currency.format(p.listPrice)}
                    </td>
                    <td className="px-4 py-3 text-xs text-mute">
                      {SYNC[i % SYNC.length]}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          aria-label={`Editar ${p.name}`}
                          className="grid h-8 w-8 place-items-center rounded-md text-haze transition-colors hover:bg-panel-2 hover:text-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
                        >
                          <IconEdit className="text-base" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Eliminar ${p.name}`}
                          className="grid h-8 w-8 place-items-center rounded-md text-haze transition-colors hover:bg-coral/10 hover:text-coral focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
                        >
                          <IconTrash className="text-base" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
