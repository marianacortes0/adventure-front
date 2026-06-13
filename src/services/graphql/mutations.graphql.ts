import { gql } from "@apollo/client";

// ✔ SDL real: AddProductPayload { productPayload { productId name listPrice } }
//   Payload ANIDADO; aquí el campo es productId (minúscula), no productID.
export const ADD_PRODUCT = gql`
  mutation AddProduct($input: AddProductInput!) {
    addProduct(input: $input) {
      productPayload {
        productId
        name
        listPrice
      }
    }
  }
`;

// ✔ SDL real: updatePrice recibe UN input object (UpdatePriceInput { id, newPrice }),
//   NO argumentos sueltos. Payload con product + errors (patrón de error tipado).
export const UPDATE_PRICE = gql`
  mutation UpdatePrice($input: UpdatePriceInput!) {
    updatePrice(input: $input) {
      product {
        productID
        name
        listPrice
      }
      errors {
        ... on ProductNotFoundError {
          message
        }
      }
    }
  }
`;
