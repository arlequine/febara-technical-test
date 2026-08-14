const RETRYABLE_STATUS_CODES = new Set([429, 503, 500, 502, 504]);

/** Modelos alternativos cuando el principal tiene alta demanda o no está disponible */
export const GEMINI_FALLBACK_MODELS = [
  'gemini-flash-lite-latest',
  'gemini-pro-latest',
  'gemini-3-flash-preview',
  'gemini-2.5-flash-lite',
] as const;

export function isRetryableGeminiError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  const message = error.message.toLowerCase();

  return (
    RETRYABLE_STATUS_CODES.has(getGeminiErrorStatus(error)) ||
    message.includes('high demand') ||
    message.includes('overloaded') ||
    message.includes('resource exhausted') ||
    message.includes('rate limit') ||
    message.includes('try again later') ||
    message.includes('unavailable')
  );
}

export function getGeminiErrorStatus(error: unknown): number {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    const status = (error as { status?: unknown }).status;
    if (typeof status === 'number') {
      return status;
    }
  }

  if (error instanceof Error) {
    const match = error.message.match(/\[(\d{3})\s/);
    if (match) {
      return Number(match[1]);
    }
  }

  return 0;
}

export function buildModelChain(primaryModel: string): string[] {
  const chain = [primaryModel, ...GEMINI_FALLBACK_MODELS];
  return [...new Set(chain)];
}

export async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function toUserFriendlyGeminiError(error: unknown): string {
  const status = getGeminiErrorStatus(error);

  if (status === 503 || (error instanceof Error && error.message.includes('high demand'))) {
    return 'Gemini tiene alta demanda en este momento. Intenta de nuevo en unos segundos.';
  }

  if (status === 429) {
    return 'Se alcanzó el límite de peticiones de Gemini. Espera un momento e intenta de nuevo.';
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Error al comunicarse con Gemini';
}
