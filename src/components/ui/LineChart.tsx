interface LineChartProps {
  data: number[];
  /** Etiquetas repartidas bajo el eje X (ej. ["-10 mins", "-5 mins", "Live"]). */
  xLabels?: string[];
  /** id único para el degradado (evita colisiones con varios charts en una página). */
  gradientId?: string;
  className?: string;
  /** Punto pulsante al final de la serie ("Live"). */
  liveDot?: boolean;
}

const W = 600;
const H = 200;
const PAD_X = 12;
const PAD_TOP = 24;
const PAD_BOTTOM = 28;

/** Catmull-Rom → Bézier: convierte puntos en una curva suave tipo "onda". */
function smoothPath(pts: [number, number][]): string {
  if (pts.length < 2) return "";
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

/**
 * Gráfico de líneas con área (capa components, SVG puro — sin librerías).
 * El trazo se "dibuja" al montar y respeta prefers-reduced-motion.
 */
export function LineChart({
  data,
  xLabels,
  gradientId = "lc-grad",
  className = "",
  liveDot = true,
}: LineChartProps) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const innerW = W - PAD_X * 2;
  const innerH = H - PAD_TOP - PAD_BOTTOM;

  const pts: [number, number][] = data.map((v, i) => {
    const x = PAD_X + (i / (data.length - 1 || 1)) * innerW;
    const y = PAD_TOP + (1 - (v - min) / span) * innerH;
    return [x, y];
  });

  const line = smoothPath(pts);
  const area = `${line} L ${pts[pts.length - 1][0].toFixed(1)} ${H - PAD_BOTTOM} L ${pts[0][0].toFixed(1)} ${H - PAD_BOTTOM} Z`;
  const last = pts[pts.length - 1];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className={`w-full ${className}`}
      role="img"
      aria-label="Serie temporal"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--color-aqua)" stopOpacity="0.35" />
          <stop offset="100%" stopColor="var(--color-aqua)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Rejilla horizontal sutil */}
      {[0.25, 0.5, 0.75].map((f) => {
        const y = PAD_TOP + f * innerH;
        return (
          <line
            key={f}
            x1={PAD_X}
            x2={W - PAD_X}
            y1={y}
            y2={y}
            stroke="var(--color-line)"
            strokeWidth="1"
            strokeDasharray="3 5"
          />
        );
      })}

      {/* Área */}
      <path
        d={area}
        fill={`url(#${gradientId})`}
        className="rise-area"
        vectorEffect="non-scaling-stroke"
      />

      {/* Línea */}
      <path
        d={line}
        fill="none"
        stroke="var(--color-mint)"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="draw-line"
        vectorEffect="non-scaling-stroke"
      />

      {/* Punto "Live" */}
      {liveDot && (
        <>
          <circle cx={last[0]} cy={last[1]} r="7" fill="var(--color-mint)" opacity="0.18" />
          <circle cx={last[0]} cy={last[1]} r="3.5" fill="var(--color-mint)" />
        </>
      )}

      {/* Etiquetas del eje X */}
      {xLabels?.map((label, i) => {
        const x =
          xLabels.length === 1
            ? W / 2
            : PAD_X + (i / (xLabels.length - 1)) * innerW;
        const anchor =
          i === 0 ? "start" : i === xLabels.length - 1 ? "end" : "middle";
        return (
          <text
            key={label}
            x={x}
            y={H - 8}
            textAnchor={anchor}
            className="fill-[var(--color-mute)] font-mono"
            fontSize="11"
          >
            {label}
          </text>
        );
      })}
    </svg>
  );
}
