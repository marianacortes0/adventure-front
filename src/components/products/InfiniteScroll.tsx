"use client";
import { useEffect, useRef } from "react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

interface InfiniteScrollProps {
  hasNext: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
}

/**
 * Centinela de scroll infinito (Escenario A). Un IntersectionObserver dispara
 * `onLoadMore` cuando el usuario se acerca al final de la lista.
 */
export function InfiniteScroll({
  hasNext,
  loadingMore,
  onLoadMore,
}: InfiniteScrollProps) {
  const sentinel = useRef<HTMLDivElement>(null);
  // Ref para que el observer siempre llame al callback más reciente.
  const loadRef = useRef(onLoadMore);
  useEffect(() => {
    loadRef.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasNext) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadRef.current();
      },
      { rootMargin: "240px" } // precarga antes de llegar al borde
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNext]);

  if (!hasNext && !loadingMore) {
    return (
      <p className="py-6 text-center font-mono text-xs uppercase tracking-wider text-mute">
        Fin del catálogo
      </p>
    );
  }

  return (
    <div ref={sentinel} className="py-4">
      {loadingMore && <LoadingSpinner />}
    </div>
  );
}
