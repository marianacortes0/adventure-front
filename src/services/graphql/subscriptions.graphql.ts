import { gql } from "@apollo/client";

// Escenario C: ambas retornan ProductPayload { productId name listPrice }.
export const ON_PRODUCT_ADDED = gql`
  subscription OnProductAdded {
    onProductAdded {
      productId
      name
      listPrice
    }
  }
`;

export const ON_PRICE_CHANGED = gql`
  subscription OnPriceChanged {
    onPriceChanged {
      productId
      name
      listPrice
    }
  }
`;
