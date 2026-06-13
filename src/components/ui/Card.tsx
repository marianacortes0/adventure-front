import type { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Resalta el borde con tinte teal y un glow sutil. */
  glow?: boolean;
}

/**
 * Superficie base del tema (capa components). Panel oscuro, borde sutil,
 * esquinas de 12px — el contenedor de todo el dashboard.
 */
export function Card({ glow = false, className = "", ...props }: CardProps) {
  return (
    <div
      className={`rounded-xl border bg-panel/80 ${
        glow
          ? "border-teal/30 shadow-[0_0_40px_-15px_rgba(45,212,191,0.45)]"
          : "border-line"
      } ${className}`}
      {...props}
    />
  );
}
