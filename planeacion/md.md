# Plan de ejecución — FRONT-END Next.js (arquitectura en capas) para la API GraphQL AdventureWorks

> **Documento de instrucciones para una IA asistente de código (o desarrollador).**
> Objetivo: construir, paso a paso, un front-end **exclusivamente cliente** con
> **Next.js 15 (App Router) + TypeScript + Apollo Client** que consuma la API GraphQL
> de Hot Chocolate (`PLAN_API_GraphQL_AdventureWorks.md`), con **arquitectura en capas
> (services → hooks → components → pages)** e implementando **TODOS los escenarios
> de uso (A, B, C y D)** de la guía SENA CEET ADSO.
>
> ⚠ Este plan NO modifica el backend, con UNA excepción obligatoria: habilitar CORS
> (Fase 0), sin la cual ningún navegador podrá consumir la API.

---

## 0. Contexto y estado inicial (NO ASUMIR NADA DISTINTO)

| Ítem | Estado |
|---|---|
| Backend | API GraphQL Hot Chocolate 14+ funcional, con escenarios A, B, C y D implementados |
| Endpoint GraphQL | `https://localhost:<PUERTO>/graphql` (HTTP) y `wss://localhost:<PUERTO>/graphql` (WS) |
| Node.js | v20 LTS o superior |
| Framework | Next.js 15.x, **App Router**, TypeScript estricto |
| Cliente GraphQL | Apollo Client 3.11+ (HTTP) + `graphql-ws` (suscripciones) |
| Estilos | Tailwind CSS |

### Arquitectura en capas (regla de oro del proyecto)

```
┌──────────────────────────────────────────────────────────────┐
│  PAGES (src/app/**)            orquestación de vista, layout │
│  Solo componen; NO contienen lógica de datos ni gql          │
├──────────────────────────────────────────────────────────────┤
│  COMPONENTS (src/components)   UI presentacional             │
│  Reciben datos y callbacks por props; NO usan Apollo         │
├──────────────────────────────────────────────────────────────┤
│  HOOKS (src/hooks)             lógica de estado y datos      │
│  Único lugar con useQuery/useMutation/useSubscription        │
├──────────────────────────────────────────────────────────────┤
│  SERVICES (src/services)       acceso a la API               │
│  Cliente Apollo, documentos gql, tipos, auth                 │
└──────────────────────────────────────────────────────────────┘
        Dependencias SOLO hacia abajo: pages → components/hooks → services
```

**Reglas de capa (verificables en code review):**

1. Ningún archivo de `app/` ni `components/` importa `@apollo/client` directamente.
2. Ningún `gql` vive fuera de `src/services/graphql/`.
3. Los hooks exponen una interfaz limpia: `{ data, loading, error, acciones }`.
4. Los components son "tontos": props in, eventos out. Reutilizables y testeables.
5. La URL de la API vive **únicamente** en `.env.local`.

### Mapeo escenarios → capas (los 4 son OBLIGATORIOS)

| Escenario backend | Service (gql) | Hook | Components | Page |
|---|---|---|---|---|
| **A** — campo `category` (DataLoader) | `products.graphql.ts` | `useProducts` | `ProductTable`, `ProductFilters`, `Pagination` | `/productos` |
| **B** — `topCustomers(year)` BFF | `customers.graphql.ts` | `useTopCustomers` | `YearSelector`, `TopCustomersChart` | `/dashboard` |
| **C** — suscripciones `onProductAdded` / `onPriceChanged` | `subscriptions.graphql.ts` | `useLiveFeed` | `LiveFeed`, `ConnectionBadge` | `/tiempo-real` |
| **D** — JWT + roles en mutaciones | `mutations.graphql.ts`, `auth.service.ts` | `useAuth`, `useAddProduct`, `useUpdatePrice` | `LoginForm`, `ProductForm`, `PriceForm`, `AuthGuard` | `/login`, `/admin` |

### Esquema CONFIRMADO contra el SDL real (junio 2026) — ya no hay nada que verificar

| Elemento | Nombre/forma real en el esquema |
|---|---|
| Producto | `productID`, `name`, `listPrice`, `category` (String, del DataLoader) |
| Queries | `products`, `customers`, `productById(id: Int!)` → **retorna LISTA** `[Product!]!`, `topCustomers(year: Int!)` |
| Paginación | Relay: `nodes` + `pageInfo { hasNextPage endCursor }`; tamaño por defecto 10, máx. 50 (`topCustomers` máx. 20) |
| Filtro/orden | `ProductFilterInput` (`name: { contains }`), `order: [ProductSortInput!]` con enum `ASC`/`DESC` |
| `addProduct` | ⚠ El payload es **anidado**: `AddProductPayload { productPayload { productId name listPrice } }` — nótese que aquí es `productId` (minúscula), no `productID` |
| `updatePrice` | ⚠ Recibe **UN input object**: `updatePrice(input: { id, newPrice })`, NO argumentos sueltos. Payload: `{ product { productID ... }, errors { ... on ProductNotFoundError { message } } }` |
| Suscripciones | `onProductAdded` y `onPriceChanged` retornan `ProductPayload { productId name listPrice }` |
| `topCustomers` | `nodes { customerId totalAmount orderCount }` |

> ⚠ **Hallazgo sobre el Escenario D:** el SDL **no muestra ninguna directiva
> `@authorize`** en las mutaciones, lo que indica que el Escenario D del backend
> (JWT + rol Gestor) aún no está aplicado. El front se construye igual con su capa de
> auth completa (token, header, guard); pero la prueba F-P7 (mutación rechazada sin
> rol) solo pasará cuando el backend complete su Escenario D (Fase 7 del plan backend).

### Reglas globales para la IA ejecutora

1. Ejecutar las fases **en orden**; no avanzar si el criterio de salida falla.
2. Tras cada fase: `npm run build` sin errores de TypeScript.
3. **El esquema ya está confirmado contra el SDL real** (tabla de la sección 0):
   usar exactamente esos nombres. Atención a la trampa del esquema: `Product.productID`
   (queries) vs `ProductPayload.productId` (mutaciones y suscripciones).
4. Todo archivo que use hooks de React/Apollo lleva `"use client"` en la línea 1.
5. Nada de `<form>` con submit nativo sin `preventDefault`.

---

## FASE 0 — Prerrequisito: CORS en el backend (única modificación al back)

En `Program.cs` de `AdventureGraphQL.Api`, antes de `builder.Build()`:

```csharp
builder.Services.AddCors(o => o.AddPolicy("front", p => p
    .WithOrigins("http://localhost:3000")
    .AllowAnyHeader()
    .AllowAnyMethod()));
```

Después de `var app = builder.Build();` y antes de `MapGraphQL`:

```csharp
app.UseCors("front");
```

Verificación:

```bash
node --version          # v20+
dotnet run --project AdventureGraphQL.Api   # anotar el puerto HTTPS (ej. 7123)
dotnet dev-certs https --trust              # evita rechazos de wss:// en el navegador
```

✅ **Criterio de salida F0:** Nitro abre en `https://localhost:<PUERTO>/graphql` y CORS
está registrado.

---

## FASE 1 — Proyecto y estructura de capas

```bash
npx create-next-app@latest adventure-front --typescript --tailwind --eslint --app --src-dir --no-import-alias
cd adventure-front
npm install @apollo/client graphql graphql-ws
```

`.env.local` (puerto confirmado en Nitro: **5227**, perfil HTTP):

```env
NEXT_PUBLIC_GRAPHQL_HTTP=http://localhost:5227/graphql
NEXT_PUBLIC_GRAPHQL_WS=ws://localhost:5227/graphql
```

> Nota: como la API corre por HTTP en 5227, las URLs usan `http://` y `ws://`
> (no hay problema de certificados). Si algún día se ejecuta con el perfil HTTPS de
> `launchSettings.json`, cambiar a `https://`/`wss://` y correr
> `dotnet dev-certs https --trust`.

Crear la estructura completa (carpetas vacías incluidas):

```
adventure-front/src/
├─ app/                              ── CAPA PAGES ──
│  ├─ layout.tsx                     (ApolloWrapper + AuthProvider + Nav)
│  ├─ page.tsx                       (inicio con enlaces a los 4 escenarios)
│  ├─ productos/page.tsx             (Escenario A)
│  ├─ dashboard/page.tsx             (Escenario B)
│  ├─ tiempo-real/page.tsx           (Escenario C)
│  ├─ login/page.tsx                 (Escenario D)
│  └─ admin/page.tsx                 (Escenario D)
├─ components/                       ── CAPA COMPONENTS ──
│  ├─ layout/Nav.tsx
│  ├─ layout/ThemeToggle.tsx
│  ├─ ui/ErrorBanner.tsx
│  ├─ ui/LoadingSpinner.tsx
│  ├─ products/ProductTable.tsx
│  ├─ products/ProductFilters.tsx
│  ├─ products/Pagination.tsx
│  ├─ products/ProductForm.tsx
│  ├─ products/PriceForm.tsx
│  ├─ dashboard/YearSelector.tsx
│  ├─ dashboard/TopCustomersChart.tsx
│  ├─ live/LiveFeed.tsx
│  ├─ live/ConnectionBadge.tsx
│  └─ auth/{LoginForm.tsx, AuthGuard.tsx}
├─ hooks/                            ── CAPA HOOKS ──
│  ├─ useProducts.ts
│  ├─ useAddProduct.ts
│  ├─ useUpdatePrice.ts
│  ├─ useTopCustomers.ts
│  ├─ useLiveFeed.ts
│  ├─ useAuth.ts
│  ├─ useTheme.ts
│  └─ useDebounce.ts
├─ services/                         ── CAPA SERVICES ──
│  ├─ apollo/client.ts
│  ├─ apollo/ApolloWrapper.tsx
│  ├─ auth/auth.service.ts
│  ├─ auth/AuthContext.tsx
│  └─ graphql/
│     ├─ products.graphql.ts
│     ├─ customers.graphql.ts
│     ├─ mutations.graphql.ts
│     └─ subscriptions.graphql.ts
└─ types/
   └─ api.types.ts                   (Product, CustomerSales, LiveEvent, etc.)
```

✅ **Criterio de salida F1:** `npm run dev` levanta sin errores; estructura creada.

---

## FASE 1.5 — Sistema de diseño: paleta **Aguamarina**

Identidad visual del proyecto: mar caribeño, agua y profundidad. Toda decisión de color
sale de estos tokens — **prohibido usar hex sueltos en los componentes**.

### 1.5.1 Tokens de color

| Token | Hex | Uso |
|---|---|---|
| `espuma` | `#F0FDFA` | Fondo de página y de tarjetas claras |
| `bruma` | `#CCFBF1` | Fondos sutiles: filas hover, chips, fondo de inputs |
| `aguamarina-claro` | `#5EEAD4` | Acentos suaves, bordes activos, barra del gráfico (Escenario B) |
| `aguamarina` | `#14B8A6` | **Primario**: botones, enlaces, foco, indicador "Conectado" |
| `mar-profundo` | `#0F766E` | Hover de botones, encabezados de tabla, eyebrows |
| `abismo` | `#134E4A` | Texto principal, Nav, fondo del feed en tiempo real |
| `coral` | `#F87171` | Errores (`ErrorBanner`, `ProductNotFoundError`, "Desconectado") |
| `arena` | `#FBBF24` | Advertencias y evento "Precio actualizado" del feed |

Regla de contraste: texto sobre `espuma`/`bruma` siempre en `abismo`; texto sobre
`aguamarina`/`mar-profundo`/`abismo` siempre en `espuma`. Nunca `aguamarina-claro`
como color de texto.

### 1.5.2 Registrar los tokens en Tailwind v4 (`src/app/globals.css`)

```css
@import "tailwindcss";

@custom-variant dark (&:where(.dark, .dark *));

@theme {
  /* Paleta base Aguamarina */
  --color-espuma: #F0FDFA;
  --color-bruma: #CCFBF1;
  --color-aqua-claro: #5EEAD4;
  --color-aqua: #14B8A6;
  --color-mar: #0F766E;
  --color-abismo: #134E4A;
  --color-coral: #F87171;
  --color-arena: #FBBF24;
  /* Profundidades extra para el modo oscuro */
  --color-fosa: #042F2E;      /* fondo oscuro de página */
  --color-arrecife: #0B4A45;  /* superficies/tarjetas en oscuro */
}
```

Esto habilita clases como `bg-aqua`, `text-abismo`, `dark:bg-fosa`,
`hover:bg-mar` en todos los componentes.

### 1.5.3 Modo claro y oscuro (AMBOS, obligatorio)

Estrategia: clase `dark` en `<html>` + variante `dark:` de Tailwind. Mapeo de roles:

| Rol | Claro | Oscuro |
|---|---|---|
| Fondo de página | `espuma` | `fosa` |
| Superficies (tarjetas, inputs, filas alternas) | `bruma` | `arrecife` |
| Texto principal | `abismo` | `espuma` |
| Texto secundario | `mar` | `bruma` |
| Primario (botones, foco, enlaces) | `aqua` (hover `mar`) | `aqua` (hover `aqua-claro`) — el primario NO cambia: es la identidad |
| Errores / advertencias | `coral` / `arena` | iguales (ya contrastan en oscuro) |

Implementación:

1. `src/hooks/useTheme.ts` (capa hooks): estado `"light" | "dark"`, lee preferencia
   inicial de `window.matchMedia("(prefers-color-scheme: dark)")`, persiste en
   `localStorage` y agrega/quita la clase `dark` en `document.documentElement`.
2. `src/components/layout/ThemeToggle.tsx` (capa components): botón sol/luna en la
   Nav; recibe `{ theme, onToggle }` por props — el hook solo se consume en la Nav/layout.
3. Patrón en componentes: siempre en pares —
   `bg-espuma dark:bg-fosa`, `text-abismo dark:text-espuma`, `bg-bruma dark:bg-arrecife`.
4. El feed de `/tiempo-real` conserva fondo `abismo` en modo claro (su contraste es
   intencional) y pasa a `fosa` en oscuro.

✅ Verificación: alternar el toggle en las 5 rutas; ningún texto debe perder contraste AA.

### 1.5.4 Tipografía (con `next/font/google`, sin CDN)

| Rol | Fuente | Dónde |
|---|---|---|
| Display | **Outfit** (600/700) | Títulos de página, Nav, números grandes del dashboard |
| Cuerpo | **Manrope** (400/500) | Texto general, formularios, tablas |
| Datos | **JetBrains Mono** (400) | IDs, precios y horas del feed — con `font-variant-numeric: tabular-nums` para que las columnas numéricas alineen |

Cargar las tres en `app/layout.tsx` con `next/font/google` y exponerlas como variables
CSS (`--font-display`, `--font-body`, `--font-mono`) mapeadas en `@theme`.

### 1.5.5 Aplicación por componente (guía rápida)

> Decisiones cerradas: **Tailwind puro** (sin shadcn ni librerías de UI),
> densidad **espaciosa** (pensada para sustentación en pantalla proyectada),
> marca **AdventureWorks** en la Nav.

| Componente | Tratamiento |
|---|---|
| `Nav` | Fondo `abismo dark:bg-fosa`; wordmark **AdventureWorks** en Outfit 700 con la "A" en `aqua-claro`; enlaces `espuma`, activo subrayado en `aqua-claro`; `ThemeToggle` al extremo derecho |
| `ProductTable` | **Espaciosa**: celdas `px-6 py-4 text-base`; encabezado `mar` con texto `espuma`; filas alternas `espuma`/`bruma` (`dark: fosa/arrecife`); precios en mono alineados a la derecha; chip de **Categoría** con fondo `bruma` y texto `mar` (es la evidencia del Escenario A: hacerla visible) |
| Botones primarios | Altura generosa (`px-5 py-2.5`), `bg-aqua text-espuma hover:bg-mar dark:hover:bg-aqua-claro dark:hover:text-abismo`, foco `ring-2 ring-aqua-claro` |
| `ErrorBanner` | Borde izquierdo grueso `coral`, fondo `coral/10` |
| `ConnectionBadge` | Punto `aqua` pulsante (animación CSS) si conectado; `coral` estático si no |
| `LiveFeed` | Fondo `abismo dark:bg-fosa`; tarjetas de evento con borde `aqua-claro` (creado) o `arena` (precio); hora en mono |
| `TopCustomersChart` | Barras con degradado `aqua-claro → aqua`; el #1 en `mar` para jerarquía |
| `AuthGuard` (bloqueado) | Tarjeta centrada con icono de candado en `arena` |

**Elemento firma:** una franja-ola decorativa (SVG de 2 curvas en `aqua-claro`/`bruma`,
~24 px de alto) bajo el título de cada página. Es el único adorno del sitio; todo lo
demás queda sobrio.

### 1.5.6 Piso de calidad (no negociable)

- Responsive hasta 375 px (las tablas pasan a scroll horizontal con `overflow-x-auto`).
- Foco de teclado visible en todo control interactivo (`focus-visible:ring-2`).
- `prefers-reduced-motion`: desactivar el pulso del badge y cualquier transición.
- Contraste AA verificado para cada combinación de las tablas 1.5.1 y 1.5.3.

✅ **Criterio de salida F1.5:** `globals.css` con los 10 tokens y la variante `dark`;
las 3 fuentes cargan vía `next/font`; el toggle claro/oscuro funciona en el layout;
ningún componente posterior usará un hex literal.

---

## FASE 2 — CAPA SERVICES (Apollo, gql, auth)

### 2.1 `src/services/auth/auth.service.ts` (Escenario D — token en memoria)

```typescript
let token: string | null = null;

export const authService = {
  setToken: (t: string) => { token = t; },
  getToken: () => token,
  clearToken: () => { token = null; },
  isAuthenticated: () => token !== null,
};
```

### 2.2 `src/services/apollo/client.ts`

Split link: HTTP (con header `Authorization`) para query/mutation, WS para subscription.

```typescript
import { ApolloClient, HttpLink, InMemoryCache, split } from "@apollo/client";
import { setContext } from "@apollo/client/link/context";
import { GraphQLWsLink } from "@apollo/client/link/subscriptions";
import { getMainDefinition } from "@apollo/client/utilities";
import { createClient } from "graphql-ws";
import { authService } from "../auth/auth.service";

const httpLink = new HttpLink({ uri: process.env.NEXT_PUBLIC_GRAPHQL_HTTP });

const authLink = setContext((_, { headers }) => {
  const token = authService.getToken();
  return {
    headers: { ...headers, ...(token ? { authorization: `Bearer ${token}` } : {}) },
  };
});

const wsLink =
  typeof window !== "undefined"
    ? new GraphQLWsLink(createClient({ url: process.env.NEXT_PUBLIC_GRAPHQL_WS! }))
    : null;

const link =
  wsLink !== null
    ? split(
        ({ query }) => {
          const def = getMainDefinition(query);
          return def.kind === "OperationDefinition" && def.operation === "subscription";
        },
        wsLink,
        authLink.concat(httpLink)
      )
    : authLink.concat(httpLink);

export const apolloClient = new ApolloClient({ link, cache: new InMemoryCache() });
```

### 2.3 `src/services/apollo/ApolloWrapper.tsx`

```tsx
"use client";
import { ApolloProvider } from "@apollo/client";
import { apolloClient } from "./client";

export function ApolloWrapper({ children }: { children: React.ReactNode }) {
  return <ApolloProvider client={apolloClient}>{children}</ApolloProvider>;
}
```

### 2.4 `src/services/graphql/products.graphql.ts` (Escenario A)

```typescript
import { gql } from "@apollo/client";

// ✔ Confirmado contra el SDL: productID, category, ProductFilterInput, [ProductSortInput!]
export const GET_PRODUCTS = gql`
  query GetProducts($first: Int!, $after: String, $where: ProductFilterInput, $order: [ProductSortInput!]) {
    products(first: $first, after: $after, where: $where, order: $order) {
      nodes { productID name listPrice category }
      pageInfo { hasNextPage endCursor }
    }
  }
`;
```

### 2.5 `src/services/graphql/customers.graphql.ts` (Escenario B)

```typescript
import { gql } from "@apollo/client";

export const TOP_CUSTOMERS = gql`
  query TopCustomers($year: Int!, $first: Int!) {
    topCustomers(year: $year, first: $first) {
      nodes { customerId totalAmount orderCount }
    }
  }
`;
```

### 2.6 `src/services/graphql/mutations.graphql.ts` (Escenario D)

```typescript
import { gql } from "@apollo/client";

// ✔ SDL real: AddProductPayload { productPayload { productId name listPrice } }
//   (payload ANIDADO, y aquí el campo es productId con minúscula)
export const ADD_PRODUCT = gql`
  mutation AddProduct($input: AddProductInput!) {
    addProduct(input: $input) {
      productPayload { productId name listPrice }
    }
  }
`;

// ✔ SDL real: updatePrice recibe UN input object (UpdatePriceInput { id, newPrice }),
//   NO argumentos sueltos. El payload trae product + errors (patrón de error tipado).
export const UPDATE_PRICE = gql`
  mutation UpdatePrice($input: UpdatePriceInput!) {
    updatePrice(input: $input) {
      product { productID name listPrice }
      errors { ... on ProductNotFoundError { message } }
    }
  }
`;
```

### 2.7 `src/services/graphql/subscriptions.graphql.ts` (Escenario C)

```typescript
import { gql } from "@apollo/client";

export const ON_PRODUCT_ADDED = gql`
  subscription { onProductAdded { productId name listPrice } }
`;

export const ON_PRICE_CHANGED = gql`
  subscription { onPriceChanged { productId name listPrice } }
`;
```

### 2.8 `src/types/api.types.ts`

```typescript
export interface Product {
  productID: number;
  name: string;
  listPrice: number;
  category: string | null;
}

export interface CustomerSales {
  customerId: number;
  totalAmount: number;
  orderCount: number;
}

export interface LiveEvent {
  kind: "creado" | "precio";
  productId: number;
  name: string;
  listPrice: number;
  at: string; // hora local
}
```

✅ **Criterio de salida F2:** compila; ningún archivo fuera de `services/` contiene `gql`.

---

## FASE 3 — CAPA HOOKS (toda la lógica de datos vive aquí)

### 3.1 `src/hooks/useDebounce.ts` (utilitario)

```typescript
"use client";
import { useEffect, useState } from "react";

export function useDebounce<T>(value: T, ms = 400): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}
```

### 3.2 `src/hooks/useProducts.ts` (Escenario A)

Encapsula búsqueda, orden y paginación por cursor. La page solo consume su contrato.

```typescript
"use client";
import { useQuery } from "@apollo/client";
import { useState } from "react";
import { GET_PRODUCTS } from "@/services/graphql/products.graphql";
import { useDebounce } from "./useDebounce";

const PAGE_SIZE = 10;

export function useProducts() {
  const [search, setSearch] = useState("");
  const [orderDesc, setOrderDesc] = useState(true);
  const [cursors, setCursors] = useState<(string | null)[]>([null]); // pila para "Anterior"

  const debouncedSearch = useDebounce(search);
  const after = cursors[cursors.length - 1];

  const { data, loading, error } = useQuery(GET_PRODUCTS, {
    variables: {
      first: PAGE_SIZE,
      after,
      where: debouncedSearch ? { name: { contains: debouncedSearch } } : undefined,
      order: [{ listPrice: orderDesc ? "DESC" : "ASC" }],
    },
  });

  const pageInfo = data?.products?.pageInfo;

  return {
    products: data?.products?.nodes ?? [],
    loading,
    error: error?.message ?? null,
    search,
    setSearch: (s: string) => { setSearch(s); setCursors([null]); }, // reset paginación
    orderDesc,
    toggleOrder: () => { setOrderDesc(d => !d); setCursors([null]); },
    hasNext: pageInfo?.hasNextPage ?? false,
    hasPrev: cursors.length > 1,
    next: () => pageInfo?.endCursor && setCursors(c => [...c, pageInfo.endCursor]),
    prev: () => setCursors(c => c.slice(0, -1)),
  };
}
```

### 3.3 `src/hooks/useAddProduct.ts` y `src/hooks/useUpdatePrice.ts` (Escenario D)

```typescript
"use client";
import { useMutation } from "@apollo/client";
import { ADD_PRODUCT } from "@/services/graphql/mutations.graphql";

export function useAddProduct() {
  const [mutate, { loading, error, data }] = useMutation(ADD_PRODUCT, {
    refetchQueries: ["GetProducts"],
  });

  return {
    addProduct: (input: {
      name: string; productNumber: string; listPrice: number;
      productSubcategoryId?: number | null;
    }) => mutate({ variables: { input } }),
    loading,
    error: error?.message ?? null,       // incluye "El precio no puede ser negativo"
    created: data?.addProduct?.productPayload ?? null, // ✔ payload anidado del SDL
  };
}
```

`useUpdatePrice` es análogo con `UPDATE_PRICE`, pero ojo a las dos diferencias del SDL:
las variables van **dentro de un input object** y el error tipado viene en `errors`:

```typescript
const [mutate, { loading, error, data }] = useMutation(UPDATE_PRICE, {
  refetchQueries: ["GetProducts"],
});

const updatePrice = (id: number, newPrice: number) =>
  mutate({ variables: { input: { id, newPrice } } }); // ✔ UpdatePriceInput

const updated = data?.updatePrice?.product ?? null;
const typedError =
  data?.updatePrice?.errors?.[0]?.message ?? null; // ProductNotFoundError (P7)
```

### 3.4 `src/hooks/useTopCustomers.ts` (Escenario B)

```typescript
"use client";
import { useQuery } from "@apollo/client";
import { useState } from "react";
import { TOP_CUSTOMERS } from "@/services/graphql/customers.graphql";

export function useTopCustomers() {
  const [year, setYear] = useState(2013); // AdventureWorks tiene datos 2011–2014
  const { data, loading, error } = useQuery(TOP_CUSTOMERS, {
    variables: { year, first: 10 },
  });
  return {
    year, setYear,
    customers: data?.topCustomers?.nodes ?? [],
    loading,
    error: error?.message ?? null,
  };
}
```

### 3.5 `src/hooks/useLiveFeed.ts` (Escenario C)

```typescript
"use client";
import { useSubscription } from "@apollo/client";
import { useState } from "react";
import { ON_PRICE_CHANGED, ON_PRODUCT_ADDED } from "@/services/graphql/subscriptions.graphql";
import type { LiveEvent } from "@/types/api.types";

export function useLiveFeed() {
  const [events, setEvents] = useState<LiveEvent[]>([]);

  const push = (kind: LiveEvent["kind"], p: any) =>
    setEvents(prev => [
      { kind, ...p, at: new Date().toLocaleTimeString() },
      ...prev,
    ].slice(0, 50));

  const added = useSubscription(ON_PRODUCT_ADDED, {
    onData: ({ data }) => data.data?.onProductAdded && push("creado", data.data.onProductAdded),
  });

  const priced = useSubscription(ON_PRICE_CHANGED, {
    onData: ({ data }) => data.data?.onPriceChanged && push("precio", data.data.onPriceChanged),
  });

  return {
    events,
    connected: !added.error && !priced.error,
    error: added.error?.message ?? priced.error?.message ?? null,
  };
}
```

### 3.6 `src/hooks/useAuth.ts` (Escenario D)

Consume `AuthContext` (creado en F2/F4): expone `{ isAuthenticated, login(token), logout() }`.
`login` llama `authService.setToken` y actualiza estado de React para re-renderizar el guard.

✅ **Criterio de salida F3:** compila; `@apollo/client` solo se importa en `hooks/` y `services/`.

---

## FASE 4 — CAPA COMPONENTS (presentacional, sin Apollo)

Todos reciben datos y callbacks **por props**. Resumen de contratos:

| Componente | Props (contrato) |
|---|---|
| `ProductTable` | `products: Product[]` → tabla con ID, Nombre, Precio, **Categoría** (evidencia Escenario A) |
| `ProductFilters` | `search, onSearch, orderDesc, onToggleOrder` |
| `Pagination` | `hasNext, hasPrev, onNext, onPrev` |
| `ProductForm` | `onSubmit(input), loading, error, created` — valida nombre/número no vacíos y precio ≥ 0 en cliente; muestra `error` del servidor en `ErrorBanner` (caso P5: precio −1) |
| `PriceForm` | `onSubmit(id, newPrice), loading, error, typedError, updated` — `typedError` muestra el mensaje de `ProductNotFoundError` (caso P7) |
| `YearSelector` | `year, onChange` — `<select>` 2011–2014 |
| `TopCustomersChart` | `customers: CustomerSales[]` — tabla top 10 + barra horizontal proporcional (`div` con width %; sin librería de gráficos). Montos con `Intl.NumberFormat("es-CO")` |
| `LiveFeed` | `events: LiveEvent[]` — tarjetas: verde "Producto creado" / ámbar "Precio actualizado", con hora |
| `ConnectionBadge` | `connected: boolean` — punto verde/rojo "Conectado"/"Desconectado" |
| `LoginForm` | `onLogin(token)` — campo para pegar el JWT de pruebas |
| `AuthGuard` | `children` — usa `useAuth`; si no hay sesión, muestra aviso "Se requiere rol Gestor" + enlace a `/login` |
| `ErrorBanner` / `LoadingSpinner` | `message` / — (compartidos por todas las vistas) |

✅ **Criterio de salida F4:** ningún archivo de `components/` importa `@apollo/client`
ni nada de `services/graphql/` (solo tipos de `types/`).

---

## FASE 5 — CAPA PAGES (composición, una vista por escenario)

### 5.1 `app/layout.tsx`

`<ApolloWrapper>` + `<AuthProvider>` envolviendo `{children}`, con `<Nav>` arriba
(enlaces: Productos, Dashboard, Tiempo real, Admin, Login).

### 5.2 `/productos` — Escenario A

```tsx
"use client";
import { useProducts } from "@/hooks/useProducts";
import { ProductTable } from "@/components/products/ProductTable";
import { ProductFilters } from "@/components/products/ProductFilters";
import { Pagination } from "@/components/products/Pagination";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export default function ProductosPage() {
  const p = useProducts();
  return (
    <main className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Catálogo de productos</h1>
      <ProductFilters search={p.search} onSearch={p.setSearch}
                      orderDesc={p.orderDesc} onToggleOrder={p.toggleOrder} />
      {p.error && <ErrorBanner message={p.error} />}
      {p.loading ? <LoadingSpinner /> : <ProductTable products={p.products} />}
      <Pagination hasNext={p.hasNext} hasPrev={p.hasPrev} onNext={p.next} onPrev={p.prev} />
    </main>
  );
}
```

> Este patrón (page = hook + componentes) se replica idéntico en las demás vistas.

### 5.3 `/dashboard` — Escenario B

`useTopCustomers` + `YearSelector` + `TopCustomersChart`. Incluir en la página el texto
de justificación BFF: *"Este panel obtiene todo con UNA petición GraphQL; en REST
requeriría N llamadas o un endpoint ad-hoc."* (verificable en la pestaña Red).

### 5.4 `/tiempo-real` — Escenario C

`useLiveFeed` + `ConnectionBadge` + `LiveFeed`.

### 5.5 `/login` y `/admin` — Escenario D

- `/login`: `LoginForm` → `useAuth().login(token)` → redirigir a `/admin` con `useRouter`.
- `/admin`: `<AuthGuard>` envolviendo `ProductForm` (con `useAddProduct`) y `PriceForm`
  (con `useUpdatePrice`). Sin token o sin rol `Gestor`, la mutación retorna el error de
  autorización de Hot Chocolate → mostrarlo en `ErrorBanner` (evidencia del escenario).

✅ **Criterio de salida F5:** las 5 rutas renderizan; las pages no contienen `gql` ni
hooks de Apollo directos.

---

## FASE 6 — Pruebas manuales y evidencias (espejo de P1–P7 del backend)

Ejecutar en orden y **capturar pantalla de cada una**:

| # | Prueba en la UI | Escenario / equivale a |
|---|---|---|
| F-P1 | `/productos` ordenado por precio DESC, primera página de 10 | P1 |
| F-P2 | Filtro "Mountain" en `/productos` | P2 |
| F-P3 | Columna **Categoría** poblada (resolver + DataLoader) | **A** |
| F-P4 | `/dashboard` cambia de año → tabla se actualiza con UNA petición | **B** |
| F-P5 | Crear producto válido desde `/admin` (con token Gestor) | P4 + **D** |
| F-P6 | Crear producto con precio `-1` → `ErrorBanner` con mensaje del backend | P5 |
| F-P7 | Mutación SIN token → error de autorización visible | **D** |
| F-P8 | `/tiempo-real` abierto recibe `onProductAdded` al crear desde `/admin` en otra pestaña | P6 + **C** |
| F-P9 | `updatePrice` con id `999999` → mensaje de `ProductNotFoundError`; con id real → evento `onPriceChanged` en el feed | P7 + **C** |

✅ **Criterio de salida F6:** las 9 pruebas capturadas; `npm run build` limpio.

---

## FASE 7 — Checklist de buenas prácticas (rúbrica front-end)

| Categoría | Práctica | Cómo se cumplió |
|---|---|---|
| Arquitectura | Capas con dependencia unidireccional | pages → components/hooks → services; `gql` solo en services; Apollo solo en hooks |
| Arquitectura | Componentes presentacionales reutilizables | Contratos por props (tabla F4); cero acoplamiento a la API |
| Datos | Sin over/under-fetching | Cada query pide solo los campos que la UI muestra (proyección del back) |
| Datos | Paginación por cursor (Relay) | `pageInfo.endCursor` + pila de cursores en `useProducts` |
| Datos | Caché normalizada y refresco tras mutar | `InMemoryCache` + `refetchQueries: ["GetProducts"]` |
| Tiempo real | WS solo para suscripciones | `split` link HTTP/WS en `services/apollo/client.ts` |
| Seguridad | Token fuera de localStorage y del código | Token en memoria (`auth.service`) + header vía `setContext` |
| Seguridad | UI protegida por rol | `AuthGuard` + errores de autorización del servidor mostrados |
| UX | Estados de carga y error siempre visibles | `LoadingSpinner` / `ErrorBanner` en todas las vistas |
| UX | Validación duplicada cliente + servidor | Formularios validan y además muestran el rechazo del backend |
| Código | Config por entorno | `.env.local` con `NEXT_PUBLIC_GRAPHQL_HTTP/WS` |
| Diseño | Sistema de tokens (cero hex sueltos) | Paleta Aguamarina en `@theme` de Tailwind (F1.5) |
| Diseño | Accesibilidad básica | Contraste AA, foco visible, `prefers-reduced-motion`, responsive 375 px |

---

## FASE 8 — Evidencias a entregar

1. **Repositorio Git** con commits por fase: `feat: estructura en capas`,
   `feat: services apollo+gql`, `feat: hooks`, `feat: components`,
   `feat: pages escenarios A-D`, `docs: evidencias`.
2. **Capturas F-P1…F-P9** (Fase 6).
3. **Diagrama de la arquitectura en capas** (el ASCII de la sección 0 sirve como base)
   con una frase por capa explicando su responsabilidad.
4. **Párrafo de reflexión**: cómo la separación hooks/services permitiría cambiar
   Apollo por otro cliente (urql, fetch) tocando solo `services/` y `hooks/`, sin
   modificar ninguna page ni component.

---

## Resolución de problemas frecuentes (para la IA ejecutora)

| Síntoma | Causa probable | Acción |
|---|---|---|
| `CORS policy: No 'Access-Control-Allow-Origin'` | Fase 0 omitida | `AddCors` + `UseCors("front")` en el backend |
| `ERR_CERT_AUTHORITY_INVALID` / WSS no conecta | Certificado dev no confiado | `dotnet dev-certs https --trust` y reiniciar navegador |
| Suscripción nunca conecta | URL `ws://` en vez de `wss://`, o falta `UseWebSockets` | Revisar `.env.local` y `Program.cs` |
| `Cannot query field "productId" on type "Product"` | Nombres del scaffold (`productID`) | Corregir gql usando el autocompletado de Nitro |
| Hook de Apollo lanza error de server component | Falta `"use client"` | Agregarlo en la línea 1 del archivo |
| La tabla no refresca tras crear producto | Caché de Apollo | `refetchQueries: ["GetProducts"]` |
| `Variable "$order" got invalid value` | El sort de Hot Chocolate es **lista** | `order: [{ listPrice: DESC }]` |
| Mutación falla con 401/AUTH_NOT_AUTHORIZED | Sin token o sin rol Gestor | Hacer login en `/login` con un JWT válido |
| `addProduct` falla con producto válido | `productNumber` duplicado en BD | Usar un número único (restricción de AdventureWorks) |

---

*Fin del plan. Ejecutar fase por fase validando cada criterio de salida.
Recordar: el esquema en Nitro es siempre la fuente de verdad para los nombres de campos.*
