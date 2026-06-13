"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { NAV_ITEMS, isActive } from "./nav-items";
import { IconSearch } from "@/components/ui/icons";

/**
 * Barra superior (capa components): wordmark, navegación con subrayado activo,
 * buscador funcional (envía al catálogo filtrando por nombre) y avatar.
 */
export function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState("");

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/productos?q=${encodeURIComponent(q)}` : "/productos");
  };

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
        <form onSubmit={submitSearch} className="relative hidden items-center sm:flex" role="search">
          <IconSearch className="pointer-events-none absolute left-3 text-base text-mute" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar productos…"
            aria-label="Buscar productos por nombre"
            className="w-44 rounded-full border border-line bg-panel/70 py-2 pl-9 pr-4 text-sm text-ink placeholder:text-mute focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal lg:w-64"
          />
        </form>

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
