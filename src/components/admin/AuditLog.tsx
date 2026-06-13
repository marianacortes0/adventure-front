import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

type Status = "SUCCESS" | "DENIED" | "ERROR";

interface Entry {
  op: string;
  status: Status;
  actor: string;
  at: string;
  detail: string;
}

const STATUS_TONE: Record<Status, "leaf" | "coral" | "amber"> = {
  SUCCESS: "leaf",
  DENIED: "coral",
  ERROR: "amber",
};

// Bitácora decorativa (la API no expone audit log): refleja los casos P5/P7.
const ENTRIES: Entry[] = [
  { op: "addProduct", status: "SUCCESS", actor: "admin_dev", at: "2s ago", detail: "Mountain Bike XR creado" },
  { op: "updatePrice", status: "SUCCESS", actor: "admin_dev", at: "1m ago", detail: "#680 → $250.00" },
  { op: "addProduct", status: "DENIED", actor: "anon", at: "3m ago", detail: "Insufficient role (RBAC)" },
  { op: "updatePrice", status: "ERROR", actor: "admin_dev", at: "8m ago", detail: "ProductNotFoundError #999999" },
  { op: "addProduct", status: "SUCCESS", actor: "gestor_01", at: "12m ago", detail: "Trail King v2 creado" },
];

export function AuditLog() {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 className="font-display text-lg font-bold text-ink">
          Mutation Audit Log
        </h2>
        <Badge variant="leaf" mono dot pulse>
          Streaming Realtime
        </Badge>
      </div>
      <ul className="divide-y divide-line/60">
        {ENTRIES.map((e, i) => (
          <li
            key={i}
            className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 transition-colors hover:bg-panel-2/50"
          >
            <code className="font-mono text-sm text-mint">{e.op}()</code>
            <Badge variant={STATUS_TONE[e.status]} mono>
              {e.status}
            </Badge>
            <span className="text-sm text-haze">{e.detail}</span>
            <span className="ml-auto flex items-center gap-3 font-mono text-xs text-mute">
              <span>{e.actor}</span>
              <span>{e.at}</span>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}
