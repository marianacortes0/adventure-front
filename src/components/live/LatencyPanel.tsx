import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { LineChart } from "@/components/ui/LineChart";

// Serie determinista (evita hydration mismatch): forma de onda como el mockup.
const LATENCY = [
  16, 15.2, 17, 19, 18.2, 15.5, 13, 12.4, 13.8, 16.5, 18.6, 17.2, 14.8, 13.2,
  12.8, 13.6, 14.2,
];

/**
 * Tarjeta de latencia del socket (Escenario C, presentacional). Telemetría
 * decorativa: número grande + estado + gráfico de líneas animado.
 */
export function LatencyPanel() {
  return (
    <Card glow className="p-6">
      <div className="flex items-start justify-between">
        <div>
          <span className="eyebrow">Latency (ms)</span>
          <p className="mt-1 font-display text-4xl font-extrabold tabular tracking-tight text-mint">
            14.2
            <span className="ml-1 text-lg font-semibold text-haze">ms</span>
          </p>
        </div>
        <Badge variant="leaf" mono dot pulse>
          Stable
        </Badge>
      </div>

      <div className="mt-4">
        <LineChart
          data={LATENCY}
          gradientId="latency-grad"
          xLabels={["-10 mins", "-5 mins", "Live"]}
        />
      </div>
    </Card>
  );
}
