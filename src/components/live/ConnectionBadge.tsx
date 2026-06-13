import { Badge } from "@/components/ui/Badge";

interface ConnectionBadgeProps {
  connected: boolean;
}

/** Estado del socket (Escenario C). Verde pulsante si conectado, coral si no. */
export function ConnectionBadge({ connected }: ConnectionBadgeProps) {
  return (
    <Badge
      variant={connected ? "leaf" : "coral"}
      mono
      dot
      pulse={connected}
    >
      {connected ? "Socket Connected" : "Socket Offline"}
    </Badge>
  );
}
