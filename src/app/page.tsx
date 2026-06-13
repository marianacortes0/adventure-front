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
    desc: "Catálogo con DataLoader, filtro por categoría y scroll infinito por cursor.",
    Icon: IconProducts,
    chips: ["Apollo Client", "Relay Specs", "DataLoader"],
    cta: "Abrir catálogo",
  },
  {
    href: "/tiempo-real",
    tag: "Escenario C",
    variant: "leaf",
    title: "Real-time",
    desc: "Suscripciones sobre WebSockets para inventario en vivo, sin polling.",
    Icon: IconActivity,
    chips: ["graphql-ws", "Subscriptions"],
    cta: "Live Monitor",
  },
  {
    href: "/dashboard",
    tag: "Escenario B",
    variant: "amber",
    title: "Dashboard",
    desc: "Top de clientes por año en una sola petición (patrón BFF).",
    Icon: IconDashboard,
    chips: ["BFF", "Single request"],
    cta: "Ver analítica",
  },
  {
    href: "/admin",
    tag: "Escenario D",
    variant: "coral",
    title: "Admin Control",
    desc: "Mutaciones protegidas con JWT y control de acceso por rol (RBAC).",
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
        className="flex h-full flex-col p-4 transition-colors group-hover:border-teal/40 group-hover:bg-panel-2/80"
        glow={s.feature}
      >
        <div className="flex items-center justify-between">
          <Badge variant={s.variant} mono dot>
            {s.tag}
          </Badge>
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-panel-2 text-base text-mint ring-1 ring-line">
            <s.Icon />
          </span>
        </div>

        <h2 className="mt-3 font-display text-lg font-bold text-ink">
          {s.title}
        </h2>
        <p className="mt-1 flex-1 text-xs leading-relaxed text-haze">
          {s.desc}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {s.chips.map((c) => (
            <span
              key={c}
              className="rounded-md bg-panel-2 px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-wider text-mute ring-1 ring-line"
            >
              {c}
            </span>
          ))}
        </div>

        <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-mint">
          {s.cta}
          <IconArrowRight className="text-base transition-transform group-hover:translate-x-1" />
        </span>
      </Card>
    </Link>
  );
}

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-xl border border-line bg-panel/60 px-5 py-3.5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-teal/10 blur-3xl"
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h1 className="font-display text-xl font-extrabold tracking-tight text-ink sm:text-2xl">
              AdventureWorks{" "}
              <span className="bg-gradient-to-r from-teal to-mint bg-clip-text text-transparent">
                GraphQL
              </span>
            </h1>
            <Badge variant="leaf" mono dot pulse>
              System Online
            </Badge>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/productos" className={buttonStyle.primary}>
              <IconSchema className="text-base" />
              Explorar Schema
            </Link>
            <Link href="/dashboard" className={buttonStyle.outline}>
              <IconDocs className="text-base" />
              Ver Docs
            </Link>
          </div>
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
