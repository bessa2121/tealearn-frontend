import { PuzzlePiece } from "./PuzzlePiece";

interface EmptyStateProps {
  title: string;
  description?: string;
  children?: React.ReactNode;
}

/** Estado vazio acolhedor: uma peça de quebra-cabeça "respirando" + mensagem. */
export function EmptyState({ title, description, children }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
      <PuzzlePiece color="#8B5CF6" className="h-16 w-16 animate-breathe opacity-80" />

      <h3 className="text-lg font-semibold text-foreground">{title}</h3>

      {description && (
        <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      )}

      {children}
    </div>
  );
}
