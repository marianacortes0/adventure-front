"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { fieldClass } from "@/components/ui/Field";
import { IconArrowRight } from "@/components/ui/icons";
import { useLogin } from "@/hooks/useLogin";

interface LoginFormProps {
  /** Recibe el JWT devuelto por el backend tras un login correcto. */
  onLogin: (token: string) => void;
}

export function LoginForm({ onLogin }: LoginFormProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { login, loading, error } = useLogin();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return;
    const auth = await login(username.trim(), password);
    if (auth?.token) onLogin(auth.token);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="username" className="eyebrow mb-2 block">
          Usuario
        </label>
        <input
          id="username"
          type="text"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Tu usuario"
          className={fieldClass}
        />
      </div>

      <div>
        <label htmlFor="password" className="eyebrow mb-2 block">
          Contraseña
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className={fieldClass}
        />
      </div>

      {error && (
        <p className="rounded-lg bg-coral/12 px-3 py-2 text-sm text-coral ring-1 ring-coral/30">
          {error}
        </p>
      )}

      <Button
        type="submit"
        disabled={loading || !username.trim() || !password}
        className="w-full py-3"
      >
        {loading ? "Iniciando sesión…" : "Iniciar sesión"}
        {!loading && <IconArrowRight className="text-base" />}
      </Button>
    </form>
  );
}
