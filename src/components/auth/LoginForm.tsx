"use client";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { fieldClass } from "@/components/ui/Field";
import { IconArrowRight } from "@/components/ui/icons";

interface LoginFormProps {
  onLogin: (token: string) => void;
}

export function LoginForm({ onLogin }: LoginFormProps) {
  const [token, setToken] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) return;
    onLogin(token.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <label htmlFor="jwt" className="eyebrow">
            Token JWT de pruebas (rol Gestor)
          </label>
          <span className="eyebrow !text-mint">Pegar // Capture</span>
        </div>
        <textarea
          id="jwt"
          value={token}
          onChange={(e) => setToken(e.target.value)}
          rows={4}
          placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…"
          className={`${fieldClass} resize-none font-mono text-xs leading-relaxed`}
        />
        <p className="mt-2 text-xs leading-relaxed text-mute">
          Introduce el token proporcionado por el administrador para acceder al
          entorno de gestión.
        </p>
      </div>

      <Button type="submit" className="w-full py-3">
        Iniciar sesión
        <IconArrowRight className="text-base" />
      </Button>
    </form>
  );
}
