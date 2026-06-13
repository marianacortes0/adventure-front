import {
  IconDashboard,
  IconProducts,
  IconActivity,
  IconAdmin,
} from "@/components/ui/icons";
import type { ReactElement, SVGProps } from "react";

export interface NavItem {
  href: string;
  label: string;
  Icon: (p: SVGProps<SVGSVGElement>) => ReactElement;
  /** Rutas extra que marcan este ítem como activo. */
  also?: string[];
}

/**
 * Navegación única compartida por Sidebar y Topbar (los mockups muestran ambos).
 * El landing (`/`) cuelga de "Dashboard"; la analítica vive en `/dashboard`.
 */
export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Dashboard", Icon: IconDashboard, also: ["/dashboard"] },
  { href: "/productos", label: "Products", Icon: IconProducts },
  { href: "/tiempo-real", label: "Real-time", Icon: IconActivity },
  { href: "/admin", label: "Admin", Icon: IconAdmin },
];

export function isActive(item: NavItem, pathname: string): boolean {
  if (item.href === pathname) return true;
  return (item.also ?? []).includes(pathname);
}
