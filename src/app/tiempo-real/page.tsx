"use client";
import { useLiveFeed } from "@/hooks/useLiveFeed";
import { LiveFeed } from "@/components/live/LiveFeed";
import { ConnectionBadge } from "@/components/live/ConnectionBadge";
import { LatencyPanel } from "@/components/live/LatencyPanel";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";

export default function TiempoRealPage() {
  const feed = useLiveFeed();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Live Activity Feed"
        subtitle="Monitoreo de clústeres WebSocket globales. Toda la data refleja actualizaciones de productos, ajustes de precio y mutaciones de inventario en tiempo real (Escenario C)."
        actions={<ConnectionBadge connected={feed.connected} />}
      />

      {feed.error && <ErrorBanner message={feed.error} />}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Columna principal: latencia + métricas */}
        <div className="space-y-6 lg:col-span-2">
          <LatencyPanel />
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Throughput" value="1.2k" sub="req/s" tone="teal" />
            <StatCard
              label="Active Clients"
              value="402"
              sub="sockets abiertos"
            />
            <StatCard
              label="Errors (24h)"
              value="0.02%"
              sub="dentro del umbral"
              tone="amber"
            />
          </div>
        </div>

        {/* Columna lateral: feed de eventos reales */}
        <LiveFeed events={feed.events} />
      </div>
    </div>
  );
}
