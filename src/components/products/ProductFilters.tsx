import { fieldClass } from "@/components/ui/Field";
import { buttonStyle } from "@/components/ui/Button";
import { IconSearch } from "@/components/ui/icons";

interface ProductFiltersProps {
  search: string;
  onSearch: (value: string) => void;
  orderDesc: boolean;
  onToggleOrder: () => void;
}

export function ProductFilters({
  search,
  onSearch,
  orderDesc,
  onToggleOrder,
}: ProductFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label className="relative flex flex-1 items-center">
        <IconSearch className="pointer-events-none absolute left-3.5 text-base text-mute" />
        <input
          type="search"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Buscar por nombre…"
          aria-label="Buscar productos por nombre"
          className={`${fieldClass} pl-10`}
        />
      </label>
      <button
        type="button"
        onClick={onToggleOrder}
        className={buttonStyle.outline}
      >
        Precio {orderDesc ? "↓ mayor a menor" : "↑ menor a mayor"}
      </button>
    </div>
  );
}
