import { PUZZLE_COLORS } from "@/lib/puzzle";

import { PuzzlePiece } from "./PuzzlePiece";

// Posição, tamanho e giro de cada peça. Ficam em cantos e com baixa opacidade
// para decorar sem competir com o conteúdo.
const PIECES = [
  { color: PUZZLE_COLORS[0], pos: "top-[-18px] right-[8%]", size: "h-24 w-24", rotate: "12deg", delay: "0s" },
  { color: PUZZLE_COLORS[1], pos: "top-[38%] right-[-24px]", size: "h-20 w-20", rotate: "-18deg", delay: "1.2s" },
  { color: PUZZLE_COLORS[2], pos: "bottom-[-20px] right-[22%]", size: "h-28 w-28", rotate: "24deg", delay: "2.4s" },
  { color: PUZZLE_COLORS[3], pos: "bottom-[14%] left-[-26px]", size: "h-20 w-20", rotate: "-10deg", delay: "0.6s" },
  { color: PUZZLE_COLORS[4], pos: "top-[10%] left-[40%]", size: "h-14 w-14", rotate: "30deg", delay: "1.8s" },
];

/** Peças de quebra-cabeça flutuando suavemente ao fundo de um bloco. */
export function PuzzleDecor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {PIECES.map(({ color, pos, size, rotate, delay }) => (
        <PuzzlePiece
          key={color}
          color={color}
          className={`absolute ${pos} ${size} animate-float opacity-25 dark:opacity-20`}
          style={
            {
              "--r": rotate,
              animationDelay: delay,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
