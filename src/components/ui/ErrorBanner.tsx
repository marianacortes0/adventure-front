import { IconAlert } from "@/components/ui/icons";

interface ErrorBannerProps {
  message: string;
}

export function ErrorBanner({ message }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-lg border border-coral/40 border-l-4 border-l-coral bg-coral/10 px-4 py-3 text-sm text-ink"
    >
      <IconAlert className="mt-0.5 shrink-0 text-base text-coral" />
      <span>{message}</span>
    </div>
  );
}
