import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

interface NativeSelectProps extends React.ComponentProps<"select"> {
  /** Classes aplicadas ao contêiner (ex.: largura). */
  wrapperClassName?: string;
}

/** <select> nativo com o visual do projeto (usado nos filtros e no nível TEA). */
export function NativeSelect({
  className,
  wrapperClassName,
  children,
  ...props
}: NativeSelectProps) {
  return (
    <div className={cn("relative", wrapperClassName)}>
      <select
        className={cn(
          "h-12 w-full appearance-none rounded-2xl border border-border bg-card",
          "pr-10 pl-4 text-sm font-medium text-foreground outline-none transition-colors",
          "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
          className
        )}
        {...props}
      >
        {children}
      </select>

      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-muted-foreground"
      />
    </div>
  );
}
