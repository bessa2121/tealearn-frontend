import { Check } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export interface GuideStep {
  title: string;
  description: string;
  /** Passo já realizado pelo professor. */
  done: boolean;
  onClick: () => void;
}

interface GettingStartedProps {
  steps: GuideStep[];
}

/**
 * Guia "passo a passo" do professor. O primeiro passo ainda não concluído
 * fica destacado, para que sempre haja um próximo passo claro e previsível.
 */
export function GettingStarted({ steps }: GettingStartedProps) {
  const currentIndex = steps.findIndex((step) => !step.done);

  return (
    <Card className="rounded-3xl p-6 shadow-sm">
      <div className="mb-2">
        <h2 className="text-xl font-semibold text-foreground">
          Passo a passo
        </h2>

        <p className="text-sm text-muted-foreground">
          Sem pressa: siga no seu ritmo
        </p>
      </div>

      <ol className="grid gap-4 md:grid-cols-3">
        {steps.map((step, index) => {
          const isCurrent = index === currentIndex;

          return (
            <li key={step.title}>
              <button
                type="button"
                onClick={step.onClick}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "group flex h-full w-full items-start gap-4 rounded-3xl border p-5 text-left transition-all duration-200",
                  "hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5",
                  isCurrent
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "border-border bg-card"
                )}
              >
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                    step.done
                      ? "bg-emerald-500 text-white"
                      : isCurrent
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground"
                  )}
                >
                  {step.done ? <Check size={18} aria-label="Concluído" /> : index + 1}
                </span>

                <span>
                  <span className="block font-semibold text-foreground">
                    {step.title}
                  </span>

                  <span className="mt-1 block text-sm text-muted-foreground">
                    {step.description}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
