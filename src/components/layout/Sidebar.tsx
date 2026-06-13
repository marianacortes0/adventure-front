"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { NAV_ITEMS, isActive } from "./nav-items";
import {
  IconChip,
  IconRefresh,
  IconSupport,
  IconLogout,
} from "@/components/ui/icons";

/**
 * Rail de navegación lateral (capa components). Logo "AW GraphQL", ítems con
 * icono, botón "Refresh Stream" y accesos de Soporte / Cerrar sesión abajo.
 */
export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, isAuthenticated } = useAuth();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-abyss/60 lg:flex">
      {/* Logo */}
      <Link
        href="/"
        className="flex items-center gap-3 px-5 py-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
      >
        <span className="grid h-9 w-9 place-items-center rounded-lg bg-teal/15 text-mint ring-1 ring-teal/30">
          <IconChip className="text-lg" />
        </span>
        <span className="leading-tight">
          <span className="block font-display text-sm font-extrabold text-mint">
            AW GraphQL
          </span>
          <span className="eyebrow flex items-center gap-1 !text-[0.6rem]">
            <span
              className={`inline-block h-1.5 w-1.5 rounded-full ${
                isAuthenticated ? "bg-leaf" : "bg-mute"
              }`}
            />
            {isAuthenticated ? "Sesión activa" : "Sin sesión"}
          </span>
        </span>
      </Link>

      {/* Navegación */}
      <nav className="flex-1 px-3 py-2">
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item, pathname);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${
                    active
                      ? "bg-teal/10 text-mint"
                      : "text-haze hover:bg-panel-2 hover:text-ink"
                  }`}
                >
                  {active && (
                    <span className="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-full bg-mint" />
                  )}
                  <item.Icon className="text-lg" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Acciones inferiores */}
      <div className="space-y-1 px-3 pb-5">
        <button
          type="button"
          onClick={() => router.refresh()}
          className="mb-2 flex w-full items-center justify-center gap-2 rounded-lg border border-teal/40 bg-teal/10 px-3 py-2.5 text-sm font-semibold text-mint transition-colors hover:bg-teal/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        >
          <IconRefresh className="text-base" />
          Refresh Stream
        </button>
        <Link
          href="/"
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-haze transition-colors hover:bg-panel-2 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
        >
          <IconSupport className="text-lg" />
          Support
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-haze transition-colors hover:bg-coral/10 hover:text-coral focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-coral"
        >
          <IconLogout className="text-lg" />
          Logout
        </button>
      </div>
    </aside>
  );
}
