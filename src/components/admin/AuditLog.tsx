"use client";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useAuditLog, type AuditStatus } from "@/services/audit/auditStore";

const STATUS_TONE: Record<AuditStatus, "leaf" | "coral" | "amber"> = {
  SUCCESS: "leaf",
  DENIED: "coral",
  ERROR: "amber",
};

/**
 * Bitácora REAL de las mutaciones ejecutadas en esta sesión (addProduct,
 * updatePrice, deleteProduct). El backend no expone audit log, así que se
 * construye en cliente a partir del resultado verdadero de cada mutación.
 */
export function AuditLog() {
  const entries = useAuditLog();

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="font-display text-lg font-bold text-ink">
          Mutation Audit Log
        </h2>
        <Badge variant={entries.length ? "leaf" : "neutral"} mono dot pulse={entries.length > 0}>
          {entries.length ? "Sesión activa" : "Sin actividad"}
        </Badge>
      </div>

      {entries.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-haze">
          Aún no hay mutaciones en esta sesión. Crea o edita un producto y
          aparecerán aquí en tiempo real.
        </p>
      ) : (
        <ul className="divide-y divide-line/60">
          {entries.map((e) => (
            <li
              key={e.ts}
              className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 transition-colors hover:bg-panel-2/50"
            >
              <code className="font-mono text-sm text-mint">{e.op}()</code>
              <Badge variant={STATUS_TONE[e.status]} mono>
                {e.status}
              </Badge>
              <span className="text-sm text-haze">{e.detail}</span>
              <span className="ml-auto font-mono text-xs text-mute">{e.at}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
