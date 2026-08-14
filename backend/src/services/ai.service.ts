import { getAiConfigMessage, isAiEnabled } from '../config/env';
import { AppError } from '../middleware/errorHandler';
import { getAiProvider, getAvailableProviders } from './ai/factory';
import { CollectionPokemon } from './ai/types';

function ensureAiEnabled() {
  if (!isAiEnabled) {
    throw new AppError(503, getAiConfigMessage());
  }
}

export async function generateCollectionInsights(
  collection: CollectionPokemon[]
): Promise<string> {
  ensureAiEnabled();

  try {
    return await getAiProvider().generateCollectionInsights(collection);
  } catch (error) {
    throw toAppError(error);
  }
}

export async function identifyPokemonFromImage(
  imageBase64: string,
  mimeType: string
): Promise<{ pokemonName: string; confidence: string; description: string }> {
  ensureAiEnabled();

  try {
    return await getAiProvider().identifyPokemonFromImage(imageBase64, mimeType);
  } catch (error) {
    throw toAppError(error);
  }
}

export async function comparePokemon(
  pokemon1: { name: string; types: string[]; stats: Array<{ name: string; value: number }> },
  pokemon2: { name: string; types: string[]; stats: Array<{ name: string; value: number }> }
): Promise<string> {
  ensureAiEnabled();

  try {
    return await getAiProvider().comparePokemon(pokemon1, pokemon2);
  } catch (error) {
    throw toAppError(error);
  }
}

function toAppError(error: unknown): AppError {
  const message = error instanceof Error ? error.message : 'Error de IA';

  if (message.includes('no longer available') || message.includes('is not found')) {
    return new AppError(
      502,
      'Modelo de Gemini obsoleto o inválido. Actualiza GEMINI_MODEL=gemini-flash-lite-latest en Render.'
    );
  }

  if (
    message.includes('alta demanda') ||
    message.includes('límite de peticiones') ||
    message.includes('503') ||
    message.includes('429')
  ) {
    return new AppError(503, message);
  }

  return new AppError(502, message);
}

export function checkAiAvailability(): {
  enabled: boolean;
  message: string;
  provider: string;
  model: string;
  availableProviders: string[];
} {
  if (!isAiEnabled) {
    return {
      enabled: false,
      message: getAiConfigMessage(),
      provider: process.env.AI_PROVIDER || 'gemini',
      model: '',
      availableProviders: getAvailableProviders(),
    };
  }

  const provider = getAiProvider();

  return {
    enabled: true,
    message: getAiConfigMessage(),
    provider: provider.info.name,
    model: provider.info.model,
    availableProviders: getAvailableProviders(),
  };
}
