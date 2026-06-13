export function LoadingSpinner() {
  return (
    <div
      className="flex items-center justify-center gap-3 py-12"
      role="status"
      aria-live="polite"
    >
      <span
        className="h-7 w-7 animate-spin rounded-full border-2 border-line border-t-mint"
        aria-hidden="true"
      />
      <span className="eyebrow !text-mute">Streaming…</span>
      <span className="sr-only">Cargando…</span>
    </div>
  );
}
