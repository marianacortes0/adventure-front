"use client";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/Card";
import { buttonStyle } from "@/components/ui/Button";
import { IconLock, IconArrowRight } from "@/components/ui/icons";

/**
 * Protege el contenido de /admin. Sin sesión muestra una tarjeta con candado.
 * (La autorización real por rol Gestor la impone el backend en la mutación;
 * este guard es la primera barrera de UX — Escenario D.)
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <Card className="mx-auto max-w-md p-8 text-center">
        <span className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-amber/12 text-2xl text-amber ring-1 ring-amber/30">
          <IconLock />
        </span>
        <p className="font-display text-lg font-bold text-ink">
          Se requiere rol Gestor
        </p>
        <p className="mt-2 text-sm text-haze">
          Inicia sesión con un token JWT válido para administrar productos y
          ejecutar mutaciones protegidas.
        </p>
        <Link href="/login" className={`${buttonStyle.primary} mt-5`}>
          Ir a iniciar sesión
          <IconArrowRight className="text-base" />
        </Link>
      </Card>
    );
  }

  return <>{children}</>;
}
