import { SUPPORT_LEVELS } from "@/lib/support-level";
import { cn } from "@/lib/utils";

interface SupportLevelPickerProps {
  value: number;
  onChange: (level: number) => void;
  disabled?: boolean;
}

/**
 * Seleção do nível de suporte TEA em cartões. Usa <input type="radio">
 * de verdade, então teclado (setas/Tab) e leitores de tela funcionam.
 */
export function SupportLevelPicker({
  value,
  onChange,
  disabled = false,
}: SupportLevelPickerProps) {
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="mb-3 text-sm font-medium text-foreground">
        Nível de suporte TEA do aluno
      </legend>

      <div className="grid gap-3 sm:grid-cols-3">
        {SUPPORT_LEVELS.map((level) => (
          <label
            key={level.value}
            className={cn(
              "flex cursor-pointer flex-col rounded-2xl border border-border bg-card p-4 transition-all duration-200",
              "hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/5",
              "has-[input:checked]:border-primary has-[input:checked]:bg-primary/10 has-[input:checked]:ring-2 has-[input:checked]:ring-primary/20",
              "has-[input:focus-visible]:ring-3 has-[input:focus-visible]:ring-ring/50",
              "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-60"
            )}
          >
            <input
              type="radio"
              name="support-level"
              className="sr-only"
              checked={value === level.value}
              onChange={() => onChange(level.value)}
            />

            <span className="font-semibold text-foreground">{level.title}</span>

            <span className="text-sm text-muted-foreground">
              {level.description}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
