import type { ReactNode } from "react";
import { Card } from "./Card";

interface StatCardProps {
  label: string;
  value: ReactNode;
  /** Texto auxiliar bajo el valor (tendencia, estado…). */
  sub?: ReactNode;
  icon?: ReactNode;
  /** Color del valor: por defecto texto principal. */
  tone?: "default" | "teal" | "amber" | "leaf" | "coral";
  className?: string;
}

const TONE: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "text-ink",
  teal: "text-mint",
  amber: "text-amber",
  leaf: "text-leaf",
  coral: "text-coral",
};

/** Tarjeta de métrica (capa components): eyebrow, número grande y subtítulo. */
export function StatCard({
  label,
  value,
  sub,
  icon,
  tone = "default",
  className = "",
}: StatCardProps) {
  return (
    <Card className={`p-5 ${className}`}>
      <div className="flex items-start justify-between">
        <span className="eyebrow">{label}</span>
        {icon && <span className="text-lg text-mute">{icon}</span>}
      </div>
      <p
        className={`mt-3 font-display text-3xl font-extrabold tabular tracking-tight ${TONE[tone]}`}
      >
        {value}
      </p>
      {sub && <p className="mt-1 text-xs text-haze">{sub}</p>}
    </Card>
  );
}
