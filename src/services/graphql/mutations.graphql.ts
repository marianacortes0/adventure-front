import { gql } from "@apollo/client";

// ✔ SDL real: login(input: LoginInput { username, password }) → LoginPayload
//   { authPayload { token expiresAt username } }. El token se usa como Bearer.
export const LOGIN = gql`
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      authPayload {
        token
        expiresAt
        username
      }
    }
  }
`;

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

// ✔ SDL real: deleteProduct recibe el id como ARGUMENTO suelto (id: Int!),
//   NO un input object. Payload anidado deleteProductPayload { productId name }
//   + errors tipados (ProductNotFoundError), igual patrón que updatePrice.
export const DELETE_PRODUCT = gql`
  mutation DeleteProduct($id: Int!) {
    deleteProduct(id: $id) {
      deleteProductPayload {
        productId
        name
      }
      errors {
        ... on ProductNotFoundError {
          message
        }
      }
    }
  }
`;
