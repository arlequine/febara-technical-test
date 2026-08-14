import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const aiProviderSchema = z.enum(['gemini', 'openai', 'anthropic']);

const envSchema = z.object({
  PORT: z.coerce.number().default(4000),
  MONGODB_URI: z.string().min(1),
  JWT_SECRET: z.string().min(8),
  JWT_EXPIRES_IN: z.string().default('7d'),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  AI_PROVIDER: aiProviderSchema.default('gemini'),
  GEMINI_API_KEY: z.string().optional(),
  GEMINI_MODEL: z.string().default('gemini-flash-lite-latest'),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default('gpt-4o-mini'),
  ANTHROPIC_API_KEY: z.string().optional(),
  ANTHROPIC_MODEL: z.string().default('claude-3-5-haiku-latest'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export type AiProviderName = z.infer<typeof aiProviderSchema>;

const providerKeyMap: Record<AiProviderName, keyof typeof env> = {
  gemini: 'GEMINI_API_KEY',
  openai: 'OPENAI_API_KEY',
  anthropic: 'ANTHROPIC_API_KEY',
};

const providerLabels: Record<AiProviderName, string> = {
  gemini: 'Google Gemini (Gemini Vision)',
  openai: 'OpenAI (GPT-4 Vision)',
  anthropic: 'Anthropic Claude',
};

export function getActiveProviderKey(): string | undefined {
  const keyName = providerKeyMap[env.AI_PROVIDER];
  return env[keyName] as string | undefined;
}

export const isAiEnabled = Boolean(getActiveProviderKey());

export function getAiConfigMessage(): string {
  if (isAiEnabled) {
    return `IA activa con ${providerLabels[env.AI_PROVIDER]} (${env.AI_PROVIDER})`;
  }

  const keyName = providerKeyMap[env.AI_PROVIDER];
  return `Configura ${keyName} en backend/.env para habilitar IA con ${providerLabels[env.AI_PROVIDER]}`;
}
