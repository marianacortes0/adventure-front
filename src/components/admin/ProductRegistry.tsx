"use client";
import { useState } from "react";
import type { Product } from "@/types/api.types";
import { Card } from "@/components/ui/Card";
import { buttonStyle } from "@/components/ui/Button";
import { fieldClass } from "@/components/ui/Field";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ErrorBanner } from "@/components/ui/ErrorBanner";
import { useUpdatePrice } from "@/hooks/useUpdatePrice";
import { useDeleteProduct } from "@/hooks/useDeleteProduct";
import {
  IconSearch,
  IconExport,
  IconEdit,
  IconTrash,
  IconChip,
  IconCheck,
} from "@/components/ui/icons";

interface ProductRegistryProps {
  products: Product[];
  search: string;
  onSearch: (v: string) => void;
  loading: boolean;
  error: string | null;
}

const currency = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "USD",
});

const dateFmt = new Intl.DateTimeFormat("es-CO", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

// Fecha real de última modificación (campo modifiedDate del SDL).
function lastModified(p: Product): string {
  const d = new Date(p.modifiedDate);
  return Number.isNaN(d.getTime()) ? "—" : dateFmt.format(d);
}

const TH = "px-4 py-3 font-mono text-[0.65rem] uppercase tracking-wider text-mute";
const ICON_BTN =
  "grid h-8 w-8 place-items-center rounded-md text-haze transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50";

/**
 * "Product Registry" del panel admin. TODOS los datos son reales del SDL:
 * nombre, categoría (DataLoader), N° de producto, precio y fecha de modificación.
 *
 * Acciones reales contra el backend (Escenario D):
 *  - Editar → `updatePrice` (la única mutación de edición del SDL: solo el precio).
 *  - Eliminar → `deleteProduct(id)` con confirmación inline.
 * Ambas refrescan `GetProducts` y exponen el error tipado (ProductNotFoundError).
 */
export function ProductRegistry({
  products,
  search,
  onSearch,
  loading,
  error,
}: ProductRegistryProps) {
  const { updatePrice, loading: saving } = useUpdatePrice();
  const { deleteProduct, loading: deleting } = useDeleteProduct();

  // Una sola fila en edición o en confirmación de borrado a la vez.
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draftPrice, setDraftPrice] = useState("");
  const [confirmId, setConfirmId] = useState<number | null>(null);
  // Error de negocio/validación asociado a una fila concreta.
  const [rowError, setRowError] = useState<{ id: number; msg: string } | null>(null);

  const reset = () => {
    setEditingId(null);
    setConfirmId(null);
    setDraftPrice("");
    setRowError(null);
  };

  const startEdit = (p: Product) => {
    reset();
    setEditingId(p.productID);
    setDraftPrice(String(p.listPrice));
  };

  const saveEdit = async (p: Product) => {
    const next = Number(draftPrice);
    if (!Number.isFinite(next) || next < 0) {
      setRowError({ id: p.productID, msg: "Precio inválido: debe ser un número ≥ 0." });
      return;
    }
    try {
      const res = await updatePrice(p.productID, next);
      const typed = res?.data?.updatePrice?.errors?.[0]?.message;
      if (typed) {
        setRowError({ id: p.productID, msg: typed });
        return;
      }
      reset();
    } catch (e) {
      setRowError({ id: p.productID, msg: (e as Error).message });
    }
  };

  const confirmDelete = async (p: Product) => {
    try {
      const { typedError } = await deleteProduct(p.productID);
      if (typedError) {
        setRowError({ id: p.productID, msg: typedError });
        return;
      }
      reset();
    } catch (e) {
      setRowError({ id: p.productID, msg: (e as Error).message });
    }
  };

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="font-display text-lg font-bold text-ink">
          Product Registry
        </h2>
        <div className="flex items-center gap-2">
          <label className="relative flex items-center">
            <IconSearch className="pointer-events-none absolute left-3 text-base text-mute" />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearch(e.target.value)}
              placeholder="Filtrar nodos…"
              aria-label="Filtrar productos"
              className={`${fieldClass} w-44 py-2 pl-9`}
            />
          </label>
          <button type="button" className={buttonStyle.outline}>
            <IconExport className="text-base" />
            Export
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4">
          <ErrorBanner message={error} />
        </div>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : products.length === 0 ? (
        <p className="py-10 text-center text-sm text-haze">
          No hay productos para el filtro actual.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-line text-left">
                <th className={TH}>Product Node</th>
                <th className={TH}>N° producto</th>
                <th className={`${TH} text-right`}>Price (USD)</th>
                <th className={TH}>Modificado</th>
                <th className={`${TH} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const isEditing = editingId === p.productID;
                const isConfirming = confirmId === p.productID;
                const busy =
                  (saving && isEditing) || (deleting && isConfirming);
                const err = rowError?.id === p.productID ? rowError.msg : null;
                return (
                  <tr
                    key={p.productID}
                    className="border-b border-line/60 transition-colors last:border-0 hover:bg-panel-2/60"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-panel-2 text-base text-mint ring-1 ring-line">
                          <IconChip />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-ink">
                            {p.name}
                          </p>
                          {p.category && (
                            <p className="truncate text-xs text-mute">
                              {p.category}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-haze">
                      {p.productNumber}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular text-ink">
                      {isEditing ? (
                        <input
                          type="number"
                          min={0}
                          step="0.01"
                          autoFocus
                          value={draftPrice}
                          disabled={saving}
                          onChange={(e) => setDraftPrice(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") saveEdit(p);
                            if (e.key === "Escape") reset();
                          }}
                          aria-label={`Nuevo precio de ${p.name}`}
                          className={`${fieldClass} w-28 py-1.5 text-right`}
                        />
                      ) : (
                        currency.format(p.listPrice)
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-mute">
                      {lastModified(p)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {isEditing ? (
                          <>
                            <button
                              type="button"
                              onClick={() => saveEdit(p)}
                              disabled={busy}
                              aria-label={`Guardar precio de ${p.name}`}
                              className={`${ICON_BTN} hover:bg-leaf/10 hover:text-leaf focus-visible:ring-teal`}
                            >
                              <IconCheck className="text-base" />
                            </button>
                            <button
                              type="button"
                              onClick={reset}
                              disabled={busy}
                              aria-label="Cancelar edición"
                              className={`${ICON_BTN} hover:bg-panel-2 hover:text-ink focus-visible:ring-teal`}
                            >
                              <IconClose />
                            </button>
                          </>
                        ) : isConfirming ? (
                          <>
                            <span className="mr-1 text-xs text-coral">
                              ¿Eliminar?
                            </span>
                            <button
                              type="button"
                              onClick={() => confirmDelete(p)}
                              disabled={busy}
                              aria-label={`Confirmar eliminación de ${p.name}`}
                              className={`${ICON_BTN} hover:bg-coral/10 hover:text-coral focus-visible:ring-coral`}
                            >
                              <IconTrash className="text-base" />
                            </button>
                            <button
                              type="button"
                              onClick={reset}
                              disabled={busy}
                              aria-label="Cancelar eliminación"
                              className={`${ICON_BTN} hover:bg-panel-2 hover:text-ink focus-visible:ring-teal`}
                            >
                              <IconClose />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => startEdit(p)}
                              aria-label={`Editar precio de ${p.name}`}
                              className={`${ICON_BTN} hover:bg-panel-2 hover:text-mint focus-visible:ring-teal`}
                            >
                              <IconEdit className="text-base" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                reset();
                                setConfirmId(p.productID);
                              }}
                              aria-label={`Eliminar ${p.name}`}
                              className={`${ICON_BTN} hover:bg-coral/10 hover:text-coral focus-visible:ring-coral`}
                            >
                              <IconTrash className="text-base" />
                            </button>
                          </>
                        )}
                      </div>
                      {err && (
                        <p className="mt-1 text-right text-xs text-coral">
                          {err}
                        </p>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

// Icono "cerrar" local (no existe en el set compartido).
function IconClose() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      width="1em"
      height="1em"
      aria-hidden="true"
      className="text-base"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}
