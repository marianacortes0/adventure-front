import type { CustomerSales } from "@/types/api.types";
import { Card } from "@/components/ui/Card";

interface TopCustomersChartProps {
  customers: CustomerSales[];
}

const money = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

/**
 * Top de clientes (Escenario B) como barras horizontales proporcionales
 * (SVG/div, sin librería). El #1 se resalta y las barras crecen al montar.
 */
export function TopCustomersChart({ customers }: TopCustomersChartProps) {
  if (customers.length === 0) {
    return (
      <Card className="py-12 text-center text-sm text-haze">
        Sin datos para este año.
      </Card>
    );
  }

  const max = Math.max(...customers.map((c) => c.totalAmount));

  return (
    <Card className="p-6">
      <h2 className="font-display text-lg font-bold text-ink">
        Ingresos por cliente
      </h2>
      <ol className="mt-5 space-y-4">
        {customers.map((c, i) => {
          const pct = max > 0 ? (c.totalAmount / max) * 100 : 0;
          const isTop = i === 0;
          return (
            <li key={c.customerId} className="space-y-1.5">
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-ink">
                  <span className="font-mono tabular text-mint">
                    #{i + 1}
                  </span>{" "}
                  Cliente {c.customerId}
                  <span className="text-mute"> · {c.orderCount} órdenes</span>
                </span>
                <span className="font-mono tabular font-semibold text-ink">
                  {money.format(c.totalAmount)}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-panel-2">
                <div
                  className={`grow-x h-full rounded-full ${
                    isTop
                      ? "bg-gradient-to-r from-mint to-leaf"
                      : "bg-gradient-to-r from-teal/60 to-aqua"
                  }`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
