"use client";
import { useMutation } from "@apollo/client/react";
import { LOGIN } from "@/services/graphql/mutations.graphql";

interface LoginData {
  login: {
    authPayload: {
      token: string;
      expiresAt: string;
      username: string;
    } | null;
  };
}

/**
 * Login real contra el backend: envía usuario/contraseña y devuelve el JWT.
 * El backend rechaza credenciales inválidas con "Usuario o contraseña
 * incorrectos." (llega en `error`).
 */
export function useLogin() {
  const [mutate, { loading, error }] = useMutation<LoginData>(LOGIN);

  return {
    login: async (username: string, password: string) => {
      const { data } = await mutate({
        variables: { input: { username, password } },
      });
      return data?.login?.authPayload ?? null;
    },
    loading,
    error: error?.message ?? null,
  };
}
