// Silhueta de peça de quebra-cabeça (4 encaixes arredondados)
export const PUZZLE_PATH =
  "M20,20 L40,20 C40,10 45,5 50,5 C55,5 60,10 60,20 L80,20 L80,40 C90,40 95,45 95,50 C95,55 90,60 80,60 L80,80 L60,80 C60,90 55,95 50,95 C45,95 40,90 40,80 L20,80 L20,60 C10,60 5,55 5,50 C5,45 10,40 20,40 Z";

// Cores inspiradas no espectro autista (as mesmas do logo "Learn" original)
export const PUZZLE_COLORS = [
  "#3B82F6",
  "#EF4444",
  "#EAB308",
  "#22C55E",
  "#8B5CF6",
] as const;

/** Escolhe sempre a mesma cor para o mesmo id (cards ficam estáveis). */
export function puzzleColorFor(id: number) {
  return PUZZLE_COLORS[Math.abs(id) % PUZZLE_COLORS.length];
}
