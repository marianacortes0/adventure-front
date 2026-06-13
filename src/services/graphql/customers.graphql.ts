import { gql } from "@apollo/client";

// Escenario B (BFF): topCustomers(year) resuelve todo en UNA petición.
// nodes { customerId totalAmount orderCount }; máx. 20 según el SDL.
export const TOP_CUSTOMERS = gql`
  query TopCustomers($year: Int!, $first: Int!) {
    topCustomers(year: $year, first: $first) {
      nodes {
        customerId
        totalAmount
        orderCount
      }
    }
  }
`;
