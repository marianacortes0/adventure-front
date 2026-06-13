"use client";
import { createContext, useCallback, useMemo, useState } from "react";
import { authService } from "./auth.service";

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
  const [isAuthenticated, setIsAuthenticated] = useState(
    authService.isAuthenticated()
  );

  const login = useCallback((token: string) => {
    authService.setToken(token);
    setIsAuthenticated(true);
  }, []);

  const logout = useCallback(() => {
    authService.clearToken();
    setIsAuthenticated(false);
  }, []);

  const value = useMemo(
    () => ({ isAuthenticated, login, logout }),
    [isAuthenticated, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
