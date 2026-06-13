import type { Product } from "@/types/api.types";
import { Card } from "@/components/ui/Card";
import { IconBox } from "@/components/ui/icons";

interface ProductTableProps {
  products: Product[];
}

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "USD",
});

const TH = "px-5 py-3 font-mono text-[0.65rem] uppercase tracking-wider text-mute";

// Estado REAL derivado de sellEndDate (campo del SDL): si tiene fecha de fin de
// venta, el producto ya no se comercializa.
function selling(p: Product): { label: string; tone: string } {
  return p.sellEndDate
    ? { label: "Fuera de venta", tone: "text-mute bg-panel-2 ring-line" }
    : { label: "A la venta", tone: "text-leaf bg-leaf/12 ring-leaf/30" };
}

/**
 * Tabla del catálogo (Escenario A). La columna Categoría es la evidencia
 * visible del resolver + DataLoader: por eso lleva un chip destacado.
 */
export function ProductTable({ products }: ProductTableProps) {
  if (products.length === 0) {
    return (
      <Card className="py-12 text-center text-sm text-haze">
        No hay productos para los filtros actuales.
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-line text-left">
              <th className={TH}>N° producto</th>
              <th className={TH}>Nombre</th>
              <th className={TH}>Categoría</th>
              <th className={TH}>Estado</th>
              <th className={`${TH} text-right`}>Precio</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => {
              const s = selling(p);
              return (
                <tr
                  key={p.productID}
                  className="border-b border-line/60 transition-colors last:border-0 hover:bg-panel-2/60"
                >
                  <td className="px-5 py-3.5 font-mono text-xs text-haze">
                    {p.productNumber}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-panel-2 text-base text-mint ring-1 ring-line">
                        <IconBox />
                      </span>
                      <div className="min-w-0">
                        <span className="block font-medium text-ink">{p.name}</span>
                        {p.color && (
                          <span className="text-xs text-mute">{p.color}</span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    {p.category ? (
                      <span className="rounded-full bg-teal/10 px-3 py-1 text-xs font-medium text-mint ring-1 ring-inset ring-teal/25">
                        {p.category}
                      </span>
                    ) : (
                      <span className="text-xs text-mute">—</span>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[0.7rem] font-medium ring-1 ring-inset ${s.tone}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {s.label}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right font-mono tabular font-medium text-ink">
                    {currency.format(p.listPrice)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
