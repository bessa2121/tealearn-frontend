// Rótulos baseados nos níveis de suporte do DSM-5 para o TEA.
export const SUPPORT_LEVELS = [
  { value: 1, title: "Nível 1", description: "Exige apoio" },
  { value: 2, title: "Nível 2", description: "Exige apoio substancial" },
  { value: 3, title: "Nível 3", description: "Exige apoio muito substancial" },
] as const;

export function getSupportLevel(level: number | null | undefined) {
  return SUPPORT_LEVELS.find((item) => item.value === level) ?? null;
}
