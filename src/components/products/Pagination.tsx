import { buttonStyle } from "@/components/ui/Button";
import { IconArrowLeft, IconArrowRight } from "@/components/ui/icons";

interface PaginationProps {
  hasNext: boolean;
  hasPrev: boolean;
  onNext: () => void;
  onPrev: () => void;
}

export function Pagination({
  hasNext,
  hasPrev,
  onNext,
  onPrev,
}: PaginationProps) {
  return (
    <div className="flex items-center justify-between">
      <button
        type="button"
        onClick={onPrev}
        disabled={!hasPrev}
        className={buttonStyle.outline}
      >
        <IconArrowLeft className="text-base" />
        Anterior
      </button>
      <span className="font-mono text-xs uppercase tracking-wider text-mute">
        Cursor pagination
      </span>
      <button
        type="button"
        onClick={onNext}
        disabled={!hasNext}
        className={buttonStyle.primary}
      >
        Siguiente
        <IconArrowRight className="text-base" />
      </button>
    </div>
  );
}
