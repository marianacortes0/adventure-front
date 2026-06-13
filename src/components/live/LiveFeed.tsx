import Link from "next/link";
import type { ReactElement, SVGProps } from "react";
import type { LiveEvent } from "@/types/api.types";
import { Card } from "@/components/ui/Card";
import {
  IconBox,
  IconTag,
  IconLayers,
  IconDocs,
  IconUserX,
  IconHistory,
} from "@/components/ui/icons";

interface LiveFeedProps {
  events: LiveEvent[];
}

const money = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "USD",
});

interface Row {
  Icon: (p: SVGProps<SVGSVGElement>) => ReactElement;
  tone: string;
  title: string;
  meta: string;
  at: string;
}

/** Eventos de demostración cuando aún no llega nada por el socket (matchea el mockup). */
const DEMO: Row[] = [
  {
    Icon: IconBox,
    tone: "text-leaf bg-leaf/12 ring-leaf/30",
    title: "Product Created: Mountain Bike XR",
    meta: "User: admin_dev",
    at: "2s ago",
  },
  {
    Icon: IconTag,
    tone: "text-amber bg-amber/12 ring-amber/30",
    title: "Price Updated: $250.00",
    meta: "Asset: #BK-2044",
    at: "14s ago",
  },
  {
    Icon: IconLayers,
    tone: "text-mint bg-teal/12 ring-teal/30",
    title: "Stock Mutation: +45 Units",
    meta: "Warehouse: Seattle-01",
    at: "1m ago",
  },
  {
    Icon: IconDocs,
    tone: "text-haze bg-panel-2 ring-line",
    title: "Metadata Update: Trail King v2",
    meta: "Editor: editor_03",
    at: "2m ago",
  },
  {
    Icon: IconUserX,
    tone: "text-coral bg-coral/12 ring-coral/30",
    title: "Session Terminated: User_44",
    meta: "Reason: Timeout",
    at: "5m ago",
  },
];

function liveToRow(e: LiveEvent): Row {
  const creado = e.kind === "creado";
  return {
    Icon: creado ? IconBox : IconTag,
    tone: creado
      ? "text-leaf bg-leaf/12 ring-leaf/30"
      : "text-amber bg-amber/12 ring-amber/30",
    title: creado
      ? `Product Created: ${e.name}`
      : `Price Updated: ${money.format(e.listPrice)}`,
    meta: `#${e.productId} — ${e.name}`,
    at: e.at,
  };
}

/**
 * Panel "Recent Events" (Escenario C). Muestra los eventos reales del socket
 * encima; si aún no hay ninguno, cae a un set de demostración fiel al mockup.
 */
export function LiveFeed({ events }: LiveFeedProps) {
  const live = events.map(liveToRow);
  const rows = live.length > 0 ? [...live, ...DEMO].slice(0, 6) : DEMO;

  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-ink">Recent Events</h2>
        <span className="text-mute" aria-hidden="true">
          •••
        </span>
      </div>

      <ul className="mt-4 flex-1 space-y-1">
        {rows.map((r, i) => (
          <li
            key={`${r.title}-${i}`}
            className={`flex items-start gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-panel-2 ${
              i < live.length ? "slide-in" : ""
            }`}
          >
            <span
              className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-base ring-1 ring-inset ${r.tone}`}
            >
              <r.Icon />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">{r.title}</p>
              <p className="truncate text-xs text-mute">{r.meta}</p>
            </div>
            <time className="shrink-0 font-mono text-[0.7rem] text-mute">
              {r.at}
            </time>
          </li>
        ))}
      </ul>

      <Link
        href="/tiempo-real"
        className="mt-3 flex items-center justify-center gap-2 rounded-lg border border-line py-2.5 font-mono text-xs uppercase tracking-wider text-mint transition-colors hover:bg-panel-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
      >
        <IconHistory className="text-sm" />
        View All History
      </Link>
    </Card>
  );
}
