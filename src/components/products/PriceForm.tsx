"use client";
import { useState } from "react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { Button } from "@/components/ui/Button";
import { fieldClass } from "@/components/ui/Field";
import { IconTag, IconCheck } from "@/components/ui/icons";
import type { Product } from "@/types/api.types";

interface PriceFormProps {
  onSubmit: (id: number, newPrice: number) => void;
  loading: boolean;
  error: string | null;
  typedError: string | null; // ProductNotFoundError (caso P7)
  updated: Product | null;
}

export function PriceForm({
  onSubmit,
  loading,
  error,
  typedError,
  updated,
}: PriceFormProps) {
  const [id, setId] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [clientError, setClientError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const idNum = Number(id);
    const price = Number(newPrice);
    if (!Number.isInteger(idNum) || idNum <= 0) {
      setClientError("El ID debe ser un entero positivo.");
      return;
    }
    if (Number.isNaN(price) || price < 0) {
      setClientError("El precio debe ser un número mayor o igual a 0.");
      return;
    }
    setClientError(null);
    onSubmit(idNum, price);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber/12 text-amber ring-1 ring-amber/30">
          <IconTag className="text-base" />
        </span>
        <h3 className="font-display text-lg font-bold text-ink">
          Actualizar precio
        </h3>
      </div>
      <input
        className={`${fieldClass} tabular font-mono`}
        placeholder="ID del producto"
        aria-label="ID del producto"
        inputMode="numeric"
        value={id}
        onChange={(e) => setId(e.target.value)}
      />
      <input
        className={`${fieldClass} tabular font-mono`}
        placeholder="Nuevo precio"
        aria-label="Nuevo precio"
        inputMode="decimal"
        value={newPrice}
        onChange={(e) => setNewPrice(e.target.value)}
      />
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Actualizando…" : "Actualizar precio"}
      </Button>
      {(clientError || error || typedError) && (
        <ErrorBanner message={clientError ?? error ?? typedError!} />
      )}
      {updated && (
        <p className="flex items-center gap-2 text-sm font-medium text-leaf">
          <IconCheck className="text-base" />#{updated.productID} —{" "}
          {updated.name}: nuevo precio {updated.listPrice}
        </p>
      )}
    </form>
  );
}
