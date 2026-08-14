import { CorsOptions } from 'cors';
import { env } from './env';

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

export function createCorsOptions(): CorsOptions {
  const allowedOrigins = parseAllowedOrigins(env.CORS_ORIGIN);

  return {
    origin(origin, callback) {
      if (!origin) {
        callback(null, true);
        return;
      }

      if (isOriginAllowed(origin, allowedOrigins)) {
        callback(null, origin);
        return;
      }

      console.warn(`CORS bloqueado para origen: ${origin}`);
      callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
    optionsSuccessStatus: 204,
  };
}

export function getAllowedOriginsList(): string[] {
  return parseAllowedOrigins(env.CORS_ORIGIN);
}
