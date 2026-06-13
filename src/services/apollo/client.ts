import { ApolloClient, HttpLink, InMemoryCache, split } from "@apollo/client";
import { setContext } from "@apollo/client/link/context";
import { GraphQLWsLink } from "@apollo/client/link/subscriptions";
import { getMainDefinition } from "@apollo/client/utilities";
import { createClient } from "graphql-ws";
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
const wsLink =
  typeof window !== "undefined"
    ? new GraphQLWsLink(
        createClient({ url: process.env.NEXT_PUBLIC_GRAPHQL_WS! })
      )
    : null;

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
  cache: new InMemoryCache(),
});
