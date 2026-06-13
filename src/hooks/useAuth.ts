"use client";
import { useContext } from "react";
import { AuthContext } from "@/services/auth/AuthContext";

/** Escenario D. Acceso a la sesión: { isAuthenticated, login(token), logout() }. */
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  }
  return ctx;
}
