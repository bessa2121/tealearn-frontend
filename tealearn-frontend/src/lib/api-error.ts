import { isAxiosError } from "axios";

/** Pega a mensagem enviada pela API (campo `message`) ou usa um texto padrão. */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (isAxiosError<{ message?: string }>(error)) {
    const message = error.response?.data?.message;

    if (typeof message === "string" && message.trim()) {
      return message;
    }
  }

  return fallback;
}
