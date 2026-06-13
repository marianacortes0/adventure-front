"use client";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LineChart } from "@/components/ui/LineChart";
import { useLatency } from "@/hooks/useLatency";

const INTERVAL_MS = 3000;
const SIZE = 24;

// Umbrales para clasificar el estado de la latencia real.
function status(ms: number | null, error: boolean) {
  if (error) return { variant: "coral" as const, label: "Sin conexión" };
  if (ms === null) return { variant: "neutral" as const, label: "Midiendo…" };
  if (ms < 100) return { variant: "leaf" as const, label: "Stable" };
  if (ms < 300) return { variant: "amber" as const, label: "Elevada" };
  return { variant: "coral" as const, label: "Lenta" };
}

/**
 * Tarjeta de latencia del backend (Escenario C). Mide el round-trip REAL al
 * endpoint GraphQL vía useLatency (ping cada 3s) y grafica la serie rodante.
 */
export function LatencyPanel() {
  const { series, current, error } = useLatency(INTERVAL_MS, SIZE);
  const st = status(current, error);
  const windowSec = (SIZE * INTERVAL_MS) / 1000;

  return (
    <Card glow className="p-6">
      <div className="flex items-start justify-between">
        <div>
          <span className="eyebrow">Latency (ms)</span>
          <p className="mt-1 font-display text-4xl font-extrabold tabular tracking-tight text-mint">
            {current === null ? "—" : current.toFixed(1)}
            <span className="ml-1 text-lg font-semibold text-haze">ms</span>
          </p>
        </div>
        <Badge variant={st.variant} mono dot pulse={!error && current !== null}>
          {st.label}
        </Badge>
      </div>

      <div className="mt-4">
        {series.length >= 2 ? (
          <LineChart
            data={series}
            gradientId="latency-grad"
            xLabels={[`-${windowSec}s`, `-${windowSec / 2}s`, "Live"]}
          />
        ) : (
          <div className="grid h-[160px] place-items-center text-sm text-mute">
            Midiendo latencia real del backend…
          </div>
        )}
      </div>
    </Card>
  );
}
