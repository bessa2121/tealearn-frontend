const TIME_ZONE = "America/Sao_Paulo";

/**
 * A API devolve datas em UTC (ex.: "2026-11-30T01:45:04Z"). Por segurança,
 * datas sem indicação de fuso (formato antigo) também são tratadas como UTC.
 */
function parseDate(value: string): Date {
  const hasTimeZone = /(Z|[+-]\d{2}:?\d{2})$/.test(value);

  return new Date(hasTimeZone ? value : `${value}Z`);
}

/** Ex.: 29/11/2026 */
export function formatDate(value: string): string {
  return parseDate(value).toLocaleDateString("pt-BR", {
    timeZone: TIME_ZONE,
  });
}

/** Ex.: 29/11/2026, 22:45 (horário de Brasília) */
export function formatDateTime(value: string): string {
  return parseDate(value).toLocaleString("pt-BR", {
    timeZone: TIME_ZONE,
    dateStyle: "short",
    timeStyle: "short",
  });
}
