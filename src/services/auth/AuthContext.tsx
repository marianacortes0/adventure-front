"use client";
import { createContext, useCallback, useMemo, useSyncExternalStore } from "react";
import { authService } from "./auth.service";
import { reconnectSocket } from "../apollo/client";

interface AuthContextValue {
  isAuthenticated: boolean;
  login: (token: string) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Provider de sesión. Guarda el token en authService (memoria) y mantiene un
 * espejo en estado de React para re-renderizar el AuthGuard al entrar/salir.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  // Estado de sesión leído directamente del authService (suscribible).
  // El snapshot de servidor es false → sin mismatch de hidratación.
  const isAuthenticated = useSyncExternalStore(
    authService.subscribe,
    () => authService.isAuthenticated(),
    () => false
  );

  const login = useCallback((token: string) => {
    authService.setToken(token);
    reconnectSocket(); // reenvía el token por el WS ya abierto
  }, []);

  const logout = useCallback(() => {
    authService.clearToken();
    reconnectSocket(); // cierra la sesión también en el socket
  }, []);

  const value = useMemo(
    () => ({ isAuthenticated, login, logout }),
    [isAuthenticated, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
