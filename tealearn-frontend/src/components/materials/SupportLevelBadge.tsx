import { Badge } from "@/components/ui/badge";
import { getSupportLevel } from "@/lib/support-level";
import { cn } from "@/lib/utils";

const TONES: Record<number, string> = {
  1: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  2: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
  3: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
};

interface SupportLevelBadgeProps {
  level: number | null | undefined;
  /** Mostra também a descrição (ex.: "Exige apoio substancial"). */
  withDescription?: boolean;
  className?: string;
}

/** Etiqueta com o nível de suporte TEA usado na adaptação. */
export function SupportLevelBadge({
  level,
  withDescription = false,
  className,
}: SupportLevelBadgeProps) {
  const info = getSupportLevel(level);

  if (!info) {
    return (
      <Badge variant="outline" className={className}>
        Nível não informado
      </Badge>
    );
  }

  return (
    <Badge className={cn(TONES[info.value], className)}>
      {withDescription ? `${info.title} · ${info.description}` : info.title}
    </Badge>
  );
}
