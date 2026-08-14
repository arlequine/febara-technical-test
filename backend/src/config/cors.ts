/**
 * Comprueba si un origen está permitido.
 * Soporta:
 * - URLs exactas: https://mi-app.vercel.app
 * - Wildcards de hostname: *.vercel.app
 * - Asterisco global: *
 */
export function isOriginAllowed(origin: string, allowedPatterns: string[]): boolean {
  if (allowedPatterns.includes('*')) {
    return true;
  }

  if (allowedPatterns.includes(origin)) {
    return true;
  }

  let hostname: string;
  try {
    hostname = new URL(origin).hostname;
  } catch {
    return false;
  }

  return allowedPatterns.some((pattern) => {
    if (!pattern.startsWith('*.')) {
      return false;
    }

    const suffix = pattern.slice(1); // .vercel.app
    return hostname.endsWith(suffix) || hostname === pattern.slice(2);
  });
}

export function parseAllowedOrigins(raw: string): string[] {
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}
