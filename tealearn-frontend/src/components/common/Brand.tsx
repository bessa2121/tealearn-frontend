import { cn } from "@/lib/utils";
import { PUZZLE_COLORS } from "@/lib/puzzle";

import { PuzzlePiece } from "./PuzzlePiece";

const LETTERS = ["L", "e", "a", "r", "n"];

const SIZES = {
  md: { title: "text-3xl", piece: "h-8 w-8", letter: "text-base" },
  lg: { title: "text-5xl", piece: "h-11 w-11", letter: "text-xl" },
} as const;

type BrandSize = keyof typeof SIZES;

interface BrandProps {
  size?: BrandSize;
  className?: string;
}

/** Logo "TEA" + "Learn" formado por peças de quebra-cabeça coloridas. */
export function Brand({ size = "md", className }: BrandProps) {
  const styles = SIZES[size];

  return (
    <div
      role="img"
      aria-label="TeaLearn"
      className={cn(
        "flex items-center font-bold tracking-tight text-foreground",
        styles.title,
        className
      )}
    >
      TEA
      <span className="ml-1 flex items-center" aria-hidden="true">
        {LETTERS.map((char, index) => (
          <span
            key={char}
            className={cn(
              "relative -ml-1.5 inline-flex items-center justify-center first:ml-0",
              styles.piece
            )}
          >
            <PuzzlePiece
              color={PUZZLE_COLORS[index]}
              className="absolute inset-0 h-full w-full drop-shadow-sm"
            />

            <span
              className={cn(
                "relative z-10 font-extrabold text-white",
                styles.letter
              )}
            >
              {char}
            </span>
          </span>
        ))}
      </span>
    </div>
  );
}
