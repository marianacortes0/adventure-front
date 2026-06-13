import { fieldClass } from "@/components/ui/Field";

interface YearSelectorProps {
  year: number;
  onChange: (year: number) => void;
}

const YEARS = [2011, 2012, 2013, 2014]; // datos disponibles en AdventureWorks

export function YearSelector({ year, onChange }: YearSelectorProps) {
  return (
    <label className="flex items-center gap-2">
      <span className="eyebrow">Año fiscal</span>
      <select
        value={year}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label="Año fiscal"
        className={`${fieldClass} w-auto py-2 font-mono`}
      >
        {YEARS.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </label>
  );
}
