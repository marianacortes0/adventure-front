// Tipos de dominio compartidos. Reflejan el SDL real de la API AdventureWorks.
// ⚠ Trampa del esquema: Product.productID (queries) vs ProductPayload.productId (mutaciones/suscripciones).

export interface Product {
  productID: number;
  name: string;
  listPrice: number;
  category: string | null;
  productNumber: string;
  color: string | null;
  modifiedDate: string; // ISO
  sellEndDate: string | null; // si != null, ya no está a la venta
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
  at: string; // hora local (toLocaleTimeString)
}
