"use client";
import { useQuery } from "@apollo/client/react";
import { useState } from "react";
import { TOP_CUSTOMERS } from "@/services/graphql/customers.graphql";
import type { CustomerSales } from "@/types/api.types";

interface TopCustomersData {
  topCustomers: { nodes: CustomerSales[] };
}

/** Escenario B. Top clientes por año en una sola petición (BFF). */
export function useTopCustomers() {
  const [year, setYear] = useState(2013); // AdventureWorks tiene datos 2011–2014
  const { data, loading, error } = useQuery<TopCustomersData>(TOP_CUSTOMERS, {
    variables: { year, first: 10 },
  });
  return {
    year,
    setYear,
    customers: data?.topCustomers?.nodes ?? [],
    loading,
    error: error?.message ?? null,
  };
}
