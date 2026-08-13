import { env, AiProviderName } from '../../config/env';
import { AppError } from '../../middleware/errorHandler';
import { AnthropicProvider } from './anthropic.provider';
import { GeminiProvider } from './gemini.provider';
import { OpenAiProvider } from './openai.provider';
import { AiProvider } from './types';

let cachedProvider: AiProvider | null = null;

export function getAiProvider(): AiProvider {
  if (cachedProvider) {
    return cachedProvider;
  }

  switch (env.AI_PROVIDER) {
    case 'gemini':
      cachedProvider = new GeminiProvider();
      break;
    case 'openai':
      cachedProvider = new OpenAiProvider();
      break;
    case 'anthropic':
      cachedProvider = new AnthropicProvider();
      break;
    default:
      throw new AppError(503, `Proveedor de IA no soportado: ${env.AI_PROVIDER}`);
  }

  return cachedProvider;
}

export function getAvailableProviders(): AiProviderName[] {
  const providers: AiProviderName[] = [];

  if (env.GEMINI_API_KEY) providers.push('gemini');
  if (env.OPENAI_API_KEY) providers.push('openai');
  if (env.ANTHROPIC_API_KEY) providers.push('anthropic');

  return providers;
}
