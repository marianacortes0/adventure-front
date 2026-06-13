"use client";
import { useState } from "react";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { Button } from "@/components/ui/Button";
import { fieldClass } from "@/components/ui/Field";
import { IconPlus, IconCheck } from "@/components/ui/icons";

interface AddProductInput {
  name: string;
  productNumber: string;
  listPrice: number;
  productSubcategoryId?: number | null;
}

interface Created {
  productId: number;
  name: string;
  listPrice: number;
}

interface ProductFormProps {
  onSubmit: (input: AddProductInput) => void;
  loading: boolean;
  error: string | null;
  created: Created | null;
}

export function ProductForm({
  onSubmit,
  loading,
  error,
  created,
}: ProductFormProps) {
  const [name, setName] = useState("");
  const [productNumber, setProductNumber] = useState("");
  const [listPrice, setListPrice] = useState("");
  const [clientError, setClientError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !productNumber.trim()) {
      setClientError("El nombre y el número de producto son obligatorios.");
      return;
    }
    const price = Number(listPrice);
    if (Number.isNaN(price) || price < 0) {
      setClientError("El precio debe ser un número mayor o igual a 0.");
      return;
    }
    setClientError(null);
    onSubmit({
      name: name.trim(),
      productNumber: productNumber.trim(),
      listPrice: price,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-lg bg-teal/12 text-mint ring-1 ring-teal/30">
          <IconPlus className="text-base" />
        </span>
        <h3 className="font-display text-lg font-bold text-ink">
          Crear producto
        </h3>
      </div>
      <input
        className={fieldClass}
        placeholder="Nombre"
        aria-label="Nombre del producto"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        className={fieldClass}
        placeholder="Número de producto (único)"
        aria-label="Número de producto"
        value={productNumber}
        onChange={(e) => setProductNumber(e.target.value)}
      />
      <input
        className={`${fieldClass} tabular font-mono`}
        placeholder="Precio de lista"
        aria-label="Precio de lista"
        inputMode="decimal"
        value={listPrice}
        onChange={(e) => setListPrice(e.target.value)}
      />
      <Button type="submit" disabled={loading} className="w-full">
        {loading ? "Creando…" : "Crear producto"}
      </Button>
      {(clientError || error) && (
        <ErrorBanner message={clientError ?? error!} />
      )}
      {created && (
        <p className="flex items-center gap-2 text-sm font-medium text-leaf">
          <IconCheck className="text-base" />
          Creado: #{created.productId} — {created.name}
        </p>
      )}
    </form>
  );
}
