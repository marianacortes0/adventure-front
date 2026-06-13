"use client";
import type { LiveEvent } from "@/types/api.types";
import { Card } from "@/components/ui/Card";
import { IconBox, IconTag, IconTrash } from "@/components/ui/icons";
import { liveStore } from "@/services/live/liveStore";

interface LiveFeedProps {
  events: LiveEvent[];
}

const money = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "USD",
});

/**
 * Panel "Recent Events" (Escenario C). Muestra ÚNICAMENTE eventos reales
 * recibidos por el WebSocket (onProductAdded / onPriceChanged). Sin datos de
 * relleno: si no ha llegado nada, muestra un estado vacío.
 */
export function LiveFeed({ events }: LiveFeedProps) {
  return (
    <Card className="flex h-full flex-col p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-ink">Recent Events</h2>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-mute">{events.length}</span>
          {events.length > 0 && (
            <button
              type="button"
              onClick={() => liveStore.clear()}
              aria-label="Limpiar historial de eventos"
              title="Limpiar historial"
              className="grid h-7 w-7 place-items-center rounded-md text-haze transition-colors hover:bg-coral/10 hover:text-coral focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
            >
              <IconTrash className="text-sm" />
            </button>
          )}
        </div>
      </div>

      {events.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-10 text-center">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-panel-2 text-mute ring-1 ring-line">
            <IconBox />
          </span>
          <p className="text-sm text-haze">Esperando eventos del socket…</p>
          <p className="max-w-[14rem] text-xs text-mute">
            Crea un producto o cambia un precio en Admin para verlo aparecer aquí
            en vivo.
          </p>
        </div>
      ) : (
        <ul className="mt-4 flex-1 space-y-1">
          {events.map((e, i) => {
            const creado = e.kind === "creado";
            return (
              <li
                key={`${e.productId}-${e.at}-${i}`}
                className="slide-in flex items-start gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-panel-2"
              >
                <span
                  className={`mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-base ring-1 ring-inset ${
                    creado
                      ? "text-leaf bg-leaf/12 ring-leaf/30"
                      : "text-amber bg-amber/12 ring-amber/30"
                  }`}
                >
                  {creado ? <IconBox /> : <IconTag />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">
                    {creado
                      ? `Producto creado: ${e.name}`
                      : `Precio actualizado: ${money.format(e.listPrice)}`}
                  </p>
                  <p className="truncate text-xs text-mute">
                    #{e.productId} — {e.name}
                  </p>
                </div>
                <time className="shrink-0 font-mono text-[0.7rem] text-mute">
                  {e.at}
                </time>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
