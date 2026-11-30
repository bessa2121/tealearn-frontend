import { PUZZLE_PATH } from "@/lib/puzzle";

interface PuzzlePieceProps {
  color: string;
  className?: string;
  style?: React.CSSProperties;
}

/** Peça de quebra-cabeça decorativa (não é lida por leitores de tela). */
export function PuzzlePiece({ color, className, style }: PuzzlePieceProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <path d={PUZZLE_PATH} fill={color} />
    </svg>
  );
}
