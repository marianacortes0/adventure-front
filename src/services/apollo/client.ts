import { ApolloClient, HttpLink, InMemoryCache, split } from "@apollo/client";
import { setContext } from "@apollo/client/link/context";
import { GraphQLWsLink } from "@apollo/client/link/subscriptions";
import {
  getMainDefinition,
  relayStylePagination,
} from "@apollo/client/utilities";
import { createClient, type Client as WsClient } from "graphql-ws";
import { authService } from "../auth/auth.service";

// HTTP para query/mutation; añade Authorization si hay token (Escenario D).
const httpLink = new HttpLink({ uri: process.env.NEXT_PUBLIC_GRAPHQL_HTTP });

const authLink = setContext((_, { headers }) => {
  const token = authService.getToken();
  return {
    headers: {
      ...headers,
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
  };
});

// WS solo en el navegador (no en SSR/server components).
// connectionParams es una FUNCIÓN → se reevalúa en cada (re)conexión, así el
// socket envía el JWT vigente. Sin esto, las suscripciones protegidas del
// backend (Escenario D) no entregan eventos a un socket anónimo.
// Estado REAL del socket (ciclo de vida de graphql-ws), expuesto como store.
export type SocketStatus = "connecting" | "connected" | "closed";
let socketStatus: SocketStatus = "connecting";
let socketError: string | null = null;
const socketListeners = new Set<() => void>();
function setSocketStatus(s: SocketStatus, err: string | null = null) {
  socketStatus = s;
  socketError = err;
  socketListeners.forEach((l) => l());
}
export const socketStore = {
  subscribe: (l: () => void) => {
    socketListeners.add(l);
    return () => socketListeners.delete(l);
  },
  getStatus: () => socketStatus,
  getError: () => socketError,
};

let wsClient: WsClient | null = null;
const wsLink =
  typeof window !== "undefined"
    ? (() => {
        wsClient = createClient({
          url: process.env.NEXT_PUBLIC_GRAPHQL_WS!,
          connectionParams: () => {
            const token = authService.getToken();
            return token ? { authorization: `Bearer ${token}` } : {};
          },
          on: {
            connecting: () => setSocketStatus("connecting"),
            connected: () => setSocketStatus("connected"),
            closed: () => setSocketStatus("closed"),
            error: (e) =>
              setSocketStatus("closed", e instanceof Error ? e.message : String(e)),
          },
        });
        return new GraphQLWsLink(wsClient);
      })()
    : null;

/**
 * Fuerza la reconexión del WebSocket para que reenvíe connectionParams con el
 * token vigente. Se llama tras login/logout: si el socket ya estaba abierto de
 * forma anónima, se reconecta autenticado y empiezan a llegar los eventos.
 */
export function reconnectSocket() {
  wsClient?.terminate();
}

// Split link: subscription → WS, el resto → HTTP con auth.
const link =
  wsLink !== null
    ? split(
        ({ query }) => {
          const def = getMainDefinition(query);
          return (
            def.kind === "OperationDefinition" &&
            def.operation === "subscription"
          );
        },
        wsLink,
        authLink.concat(httpLink)
      )
    : authLink.concat(httpLink);

export const apolloClient = new ApolloClient({
  link,
  cache: new InMemoryCache({
    typePolicies: {
      Query: {
        fields: {
          // Escenario A: scroll infinito. Merge automático de páginas por cursor,
          // separado por (where, order) → cambiar filtro/orden reinicia la lista.
          products: relayStylePagination(["where", "order"]),
        },
      },
    },
  }),
});
