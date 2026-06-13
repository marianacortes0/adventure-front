import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "outline" | "ghost" | "danger";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal disabled:cursor-not-allowed disabled:opacity-50";

export const buttonStyle: Record<ButtonVariant, string> = {
  primary: `${BASE} bg-teal text-deep hover:bg-mint`,
  outline: `${BASE} border border-line text-ink hover:border-line-2 hover:bg-panel-2`,
  ghost: `${BASE} text-haze hover:bg-panel-2 hover:text-ink`,
  danger: `${BASE} bg-coral/15 text-coral ring-1 ring-inset ring-coral/30 hover:bg-coral/25`,
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

/** Botón del sistema (capa components). Para enlaces, reutilizar `buttonStyle`. */
export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  return <button className={`${buttonStyle[variant]} ${className}`} {...props} />;
}
