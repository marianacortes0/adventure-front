"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS, isActive } from "./nav-items";
import { IconSearch, IconBell } from "@/components/ui/icons";

/**
 * Barra superior (capa components): wordmark, navegación con subrayado activo,
 * buscador decorativo de "stream", campana y avatar.
 */
export function Topbar() {
  const pathname = usePathname();
  const [query, setQuery] = useState("");

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-line bg-deep/80 px-4 backdrop-blur-md sm:px-6">
      <Link
        href="/"
        className="font-display text-lg font-extrabold tracking-tight text-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
      >
        Adventure<span className="text-ink">Works</span>
      </Link>

      <nav className="ml-2 hidden items-center gap-1 md:flex">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item, pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`relative rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${
                active ? "text-mint" : "text-haze hover:text-ink"
              }`}
            >
              {item.label}
              {active && (
                <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-mint" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="ml-auto flex items-center gap-3">
        <label className="relative hidden items-center sm:flex">
          <IconSearch className="pointer-events-none absolute left-3 text-base text-mute" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search data stream…"
            aria-label="Buscar en el stream"
            className="w-44 rounded-full border border-line bg-panel/70 py-2 pl-9 pr-4 text-sm text-ink placeholder:text-mute focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal lg:w-64"
          />
        </label>

        <button
          type="button"
          aria-label="Notificaciones"
          className="relative grid h-9 w-9 place-items-center rounded-full border border-line text-haze transition-colors hover:bg-panel-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        >
          <IconBell className="text-lg" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-coral ring-2 ring-deep" />
        </button>

        <span
          aria-hidden="true"
          className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-teal to-mint text-sm font-bold text-deep ring-1 ring-mint/40"
        >
          AW
        </span>
      </div>
    </header>
  );
}
