"use client";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { LoginForm } from "@/components/auth/LoginForm";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { IconChip, IconSupport } from "@/components/ui/icons";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const handleLogin = (token: string) => {
    login(token);
    router.push("/admin");
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12">
      {/* Onda decorativa de fondo */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64 w-full text-teal/10"
        viewBox="0 0 1200 200"
        preserveAspectRatio="none"
      >
        <path
          d="M0 120 C 200 60, 400 180, 600 120 S 1000 60, 1200 120 L 1200 200 L 0 200 Z"
          fill="currentColor"
        />
      </svg>

      <Card glow className="relative z-10 w-full max-w-md p-8">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-teal/15 text-xl text-mint ring-1 ring-teal/30">
            <IconChip />
          </span>
          <span className="font-display text-lg font-extrabold text-mint">
            Adventure<span className="text-ink">Works</span>
          </span>
        </div>

        <h1 className="mt-6 font-display text-3xl font-extrabold tracking-tight text-ink">
          Iniciar sesión
        </h1>
        <p className="mt-2">
          <Badge variant="amber" mono dot>
            Escenario D — JWT + Roles
          </Badge>
        </p>

        <div className="mt-6">
          <LoginForm onLogin={handleLogin} />
        </div>

        <a
          href="/login"
          className="mt-5 flex items-center justify-center gap-2 font-mono text-[0.65rem] uppercase tracking-wider text-mute transition-colors hover:text-haze"
        >
          <IconSupport className="text-sm" />
          ¿Problemas para acceder? Contactar soporte
        </a>

        <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
          <span className="flex items-center gap-2 font-mono text-[0.6rem] uppercase tracking-wider text-mute">
            <span className="h-1.5 w-1.5 rounded-full bg-leaf glow-dot" />
            Sistema de identidad activo
          </span>
          <span className="text-mute">
            <IconSupport className="text-base" />
          </span>
        </div>
      </Card>

      <p className="relative z-10 mt-6 font-mono text-[0.6rem] uppercase tracking-[0.2em] text-mute">
        Endpoint: {process.env.NEXT_PUBLIC_GRAPHQL_HTTP ?? "no configurado"}
      </p>
    </main>
  );
}
