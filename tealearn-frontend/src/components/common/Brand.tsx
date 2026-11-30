import { cn } from "@/lib/utils";

// Cores inspiradas no espectro autista (as mesmas do logo "Learn" original)
const PUZZLE_LETTERS = [
  { char: "L", color: "#3B82F6" },
  { char: "e", color: "#EF4444" },
  { char: "a", color: "#EAB308" },
  { char: "r", color: "#22C55E" },
  { char: "n", color: "#8B5CF6" },
];

// Silhueta de peça de quebra-cabeça (4 encaixes arredondados)
const PUZZLE_PATH =
  "M20,20 L40,20 C40,10 45,5 50,5 C55,5 60,10 60,20 L80,20 L80,40 C90,40 95,45 95,50 C95,55 90,60 80,60 L80,80 L60,80 C60,90 55,95 50,95 C45,95 40,90 40,80 L20,80 L20,60 C10,60 5,55 5,50 C5,45 10,40 20,40 Z";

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
        {PUZZLE_LETTERS.map(({ char, color }) => (
          <span
            key={char}
            className={cn(
              "relative -ml-1.5 inline-flex items-center justify-center first:ml-0",
              styles.piece
            )}
          >
            <svg
              viewBox="0 0 100 100"
              className="absolute inset-0 h-full w-full drop-shadow-sm"
            >
              <path d={PUZZLE_PATH} fill={color} />
            </svg>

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
