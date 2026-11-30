import type { LucideIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const TONES = {
  sky: "bg-sky-100 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300",
  violet:
    "bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300",
  emerald:
    "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-300",
  amber:
    "bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
} as const;

export type StatTone = keyof typeof TONES;

interface StatCardProps {
  title: string;
  /** Enquanto for `undefined`, o card mostra um skeleton de carregamento. */
  value?: number | string;
  icon: LucideIcon;
  tone?: StatTone;
  /** Se verdadeiro, o card sobe levemente ao passar o mouse. */
  interactive?: boolean;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  tone = "sky",
  interactive = false,
}: StatCardProps) {
  return (
    <Card
      className={cn(
        "rounded-3xl border-none p-6 shadow-sm",
        interactive && "transition hover:-translate-y-1 hover:shadow-md"
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">{title}</p>

          <div className="mt-2 text-3xl font-bold text-foreground">
            {value === undefined ? (
              <Skeleton className="h-9 w-16 rounded-xl" />
            ) : (
              value
            )}
          </div>
        </div>

        <div className={cn("rounded-3xl p-4", TONES[tone])}>
          <Icon size={26} />
        </div>
      </div>
    </Card>
  );
}
