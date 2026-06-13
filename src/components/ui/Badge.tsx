import type { ReactNode } from "react";

type Variant = "teal" | "leaf" | "amber" | "coral" | "neutral";

const VARIANTS: Record<Variant, string> = {
  teal: "bg-teal/12 text-mint ring-teal/30",
  leaf: "bg-leaf/12 text-leaf ring-leaf/30",
  amber: "bg-amber/12 text-amber ring-amber/30",
  coral: "bg-coral/12 text-coral ring-coral/30",
  neutral: "bg-panel-2 text-haze ring-line",
};

interface BadgeProps {
  children: ReactNode;
  variant?: Variant;
  /** Punto luminoso a la izquierda (estados "vivos"). */
  dot?: boolean;
  /** El punto pulsa (conexión activa). */
  pulse?: boolean;
  mono?: boolean;
  className?: string;
}

/** Píldora de estado (capa components). Mono + mayúsculas para labels técnicos. */
export function Badge({
  children,
  variant = "neutral",
  dot = false,
  pulse = false,
  mono = false,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
        VARIANTS[variant]
      } ${mono ? "font-mono uppercase tracking-wider" : ""} ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full bg-current ${
            pulse ? "glow-dot" : ""
          }`}
        />
      )}
      {children}
    </span>
  );
}
