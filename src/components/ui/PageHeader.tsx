import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  /** Fila de chips/labels técnicos sobre el título. */
  eyebrow?: ReactNode;
  /** Acciones alineadas a la derecha (botones). */
  actions?: ReactNode;
}

/**
 * Encabezado de página (capa components). Título display grande con un
 * subrayado "dibujado a mano" en teal — la firma del rediseño Oceanic.
 */
export function PageHeader({
  title,
  subtitle,
  eyebrow,
  actions,
}: PageHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="space-y-2">
        {eyebrow && <div className="flex flex-wrap items-center gap-2">{eyebrow}</div>}
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {title}
        </h1>
        <svg
          viewBox="0 0 260 14"
          preserveAspectRatio="none"
          className="h-3 w-52"
          aria-hidden="true"
        >
          <path
            d="M2 9 C 40 3, 80 12, 120 7 S 200 2, 258 8"
            fill="none"
            stroke="var(--color-teal)"
            strokeWidth="3"
            strokeLinecap="round"
            className="draw-line"
          />
        </svg>
        {subtitle && (
          <p className="max-w-2xl text-sm text-haze">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </header>
  );
}
