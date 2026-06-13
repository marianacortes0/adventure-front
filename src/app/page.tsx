import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { buttonStyle } from "@/components/ui/Button";
import {
  IconProducts,
  IconActivity,
  IconDashboard,
  IconAdmin,
  IconArrowRight,
  IconSchema,
  IconDocs,
} from "@/components/ui/icons";
import type { ReactElement, SVGProps } from "react";

interface Scenario {
  href: string;
  tag: string;
  variant: "teal" | "leaf" | "amber" | "coral";
  title: string;
  desc: string;
  Icon: (p: SVGProps<SVGSVGElement>) => ReactElement;
  chips: string[];
  cta: string;
  feature?: boolean;
}

const SCENARIOS: Scenario[] = [
  {
    href: "/productos",
    tag: "Escenario A",
    variant: "teal",
    title: "Productos",
    desc: "Gestión avanzada de catálogo con soporte para jerarquías complejas. Implementación optimizada mediante el DataLoader pattern y cursor-based pagination para rendimiento extremo en datasets masivos.",
    Icon: IconProducts,
    chips: ["Apollo Client", "Relay Specs", "DataLoader"],
    cta: "Abrir catálogo",
    feature: true,
  },
  {
    href: "/tiempo-real",
    tag: "Escenario C",
    variant: "leaf",
    title: "Real-time",
    desc: "Suscripciones activas sobre WebSockets para telemetría en vivo y actualizaciones de inventario instantáneas sin polling manual.",
    Icon: IconActivity,
    chips: ["graphql-ws", "Subscriptions"],
    cta: "Live Monitor",
  },
  {
    href: "/dashboard",
    tag: "Escenario B",
    variant: "amber",
    title: "Dashboard",
    desc: "Visualización analítica utilizando agregaciones de GraphQL resueltas en una sola petición (patrón BFF): top de clientes por año.",
    Icon: IconDashboard,
    chips: ["BFF", "Single request"],
    cta: "Ver analítica",
  },
  {
    href: "/admin",
    tag: "Escenario D",
    variant: "coral",
    title: "Admin Control",
    desc: "Interfaz de administración de alto privilegio. Mutaciones atómicas, RBAC (Role-Based Access Control) integrado en fragmentos de GraphQL y auditoría de cambios.",
    Icon: IconAdmin,
    chips: ["JWT", "RBAC", "Mutations"],
    cta: "Entrar al panel",
  },
];

function ScenarioCard({ s }: { s: Scenario }) {
  return (
    <Link
      href={s.href}
      className={`group flex flex-col rounded-xl ${
        s.feature ? "sm:row-span-2" : ""
      } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal`}
    >
      <Card
        className="flex h-full flex-col p-6 transition-colors group-hover:border-teal/40 group-hover:bg-panel-2/80"
        glow={s.feature}
      >
        <div className="flex items-start justify-between">
          <Badge variant={s.variant} mono dot>
            {s.tag}
          </Badge>
          <span className="grid h-11 w-11 place-items-center rounded-lg bg-panel-2 text-xl text-mint ring-1 ring-line">
            <s.Icon />
          </span>
        </div>

        <h2 className="mt-5 font-display text-2xl font-bold text-ink">
          {s.title}
        </h2>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-haze">
          {s.desc}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {s.chips.map((c) => (
            <span
              key={c}
              className="rounded-md bg-panel-2 px-2 py-1 font-mono text-[0.65rem] uppercase tracking-wider text-mute ring-1 ring-line"
            >
              {c}
            </span>
          ))}
        </div>

        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-mint">
          {s.cta}
          <IconArrowRight className="text-base transition-transform group-hover:translate-x-1" />
        </span>
      </Card>
    </Link>
  );
}

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl border border-line bg-panel/60 p-8 sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-teal/10 blur-3xl"
        />
        <Badge variant="leaf" mono dot pulse>
          System Online
        </Badge>
        <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
          AdventureWorks{" "}
          <span className="bg-gradient-to-r from-teal to-mint bg-clip-text text-transparent">
            GraphQL
          </span>
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-haze sm:text-base">
          Front-end en capas (services → hooks → components → pages) sobre Apollo
          Client. Implementación robusta de esquemas empresariales escalables con
          gestión de estado reactiva.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/productos" className={buttonStyle.primary}>
            <IconSchema className="text-base" />
            Explorar Schema
          </Link>
          <Link href="/dashboard" className={buttonStyle.outline}>
            <IconDocs className="text-base" />
            Ver Docs
          </Link>
        </div>
      </section>

      {/* Escenarios */}
      <section className="grid auto-rows-min gap-4 sm:grid-cols-2">
        {SCENARIOS.map((s) => (
          <ScenarioCard key={s.href} s={s} />
        ))}
      </section>
    </div>
  );
}
