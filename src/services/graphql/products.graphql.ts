import { gql } from "@apollo/client";

// ✔ Confirmado contra el SDL: productID, category (DataLoader),
//   ProductFilterInput (name.contains), order: [ProductSortInput!] (ASC/DESC).
export const GET_PRODUCTS = gql`
  query GetProducts(
    $first: Int!
    $after: String
    $where: ProductFilterInput
    $order: [ProductSortInput!]
  ) {
    products(first: $first, after: $after, where: $where, order: $order) {
      nodes {
        productID
        name
        listPrice
        category
      }
      pageInfo {
        hasNextPage
        endCursor
      }
    }
  }
`;
