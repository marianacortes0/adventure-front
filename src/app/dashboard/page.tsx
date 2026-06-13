"use client";
import { useTopCustomers } from "@/hooks/useTopCustomers";
import { YearSelector } from "@/components/dashboard/YearSelector";
import { TopCustomersChart } from "@/components/dashboard/TopCustomersChart";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LineChart } from "@/components/ui/LineChart";

const money0 = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

// Tendencia decorativa (la API entrega un corte por año, no una serie temporal).
const TREND = [42, 48, 45, 58, 63, 60, 72, 80, 76, 88, 95, 102];

export default function DashboardPage() {
  const d = useTopCustomers();

  const totalRevenue = d.customers.reduce((s, c) => s + c.totalAmount, 0);
  const totalOrders = d.customers.reduce((s, c) => s + c.orderCount, 0);
  const avgOrder = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Analytics Dashboard"
        subtitle="Top de clientes por año resuelto en una sola petición GraphQL (patrón BFF)."
        eyebrow={
          <>
            <Badge variant="amber" mono dot>
              Escenario B
            </Badge>
            <Badge variant="neutral" mono>
              BFF
            </Badge>
            <Badge variant="neutral" mono>
              Single Request
            </Badge>
          </>
        }
        actions={<YearSelector year={d.year} onChange={d.setYear} />}
      />

      <Card className="border-teal/20 bg-teal/5 p-4 text-sm text-haze">
        Este panel obtiene <strong className="text-mint">todo con una sola</strong>{" "}
        petición GraphQL; en REST requeriría N llamadas o un endpoint ad-hoc.
        Compruébalo en la pestaña <em>Red</em> del navegador.
      </Card>

      {d.error && <ErrorBanner message={d.error} />}

      {/* Métricas agregadas — derivadas de los datos reales del BFF */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Ingresos totales"
          value={d.loading ? "—" : money0.format(totalRevenue)}
          sub={`Top ${d.customers.length} clientes · ${d.year}`}
          tone="teal"
        />
        <StatCard
          label="Órdenes"
          value={d.loading ? "—" : totalOrders.toLocaleString("es-CO")}
          sub="Suma del top"
        />
        <StatCard
          label="Ticket promedio"
          value={d.loading ? "—" : money0.format(avgOrder)}
          sub="Ingresos / órdenes"
          tone="leaf"
        />
        <StatCard
          label="Clientes activos"
          value={d.loading ? "—" : d.customers.length}
          sub="En el ranking"
        />
      </div>

      {d.loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <TopCustomersChart customers={d.customers} />
          </div>
          <Card className="flex flex-col p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-ink">
                Tendencia
              </h2>
              <Badge variant="leaf" mono>
                +18%
              </Badge>
            </div>
            <p className="eyebrow mt-1">Ingresos · 12 meses</p>
            <div className="mt-auto pt-4">
              <LineChart
                data={TREND}
                gradientId="trend-grad"
                liveDot={false}
                xLabels={["Ene", "Jun", "Dic"]}
              />
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
