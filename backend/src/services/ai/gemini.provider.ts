import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';
import { env } from '../../config/env';
import {
  AiProvider,
  CollectionPokemon,
  IDENTIFY_PROMPT,
  parseIdentificationJson,
  PokemonCompareData,
} from './types';
import {
  buildModelChain,
  isRetryableGeminiError,
  sleep,
  toUserFriendlyGeminiError,
} from './gemini.utils';

/** Modelos descontinuados → reemplazo actual recomendado por Google */
const MODEL_ALIASES: Record<string, string> = {
  'gemini-2.0-flash': 'gemini-flash-latest',
  'gemini-2.0-flash-lite': 'gemini-flash-lite-latest',
  'gemini-1.5-flash': 'gemini-flash-latest',
  'gemini-1.5-flash-latest': 'gemini-flash-latest',
  'gemini-1.5-pro': 'gemini-pro-latest',
};

function resolveModel(requested: string): string {
  return MODEL_ALIASES[requested] ?? requested;
}

function generateOfflineCollectionInsights(
  collection: CollectionPokemon[],
  typeCount: Record<string, number>
): string {
  const topTypes = Object.entries(typeCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  const dominantType = topTypes[0]?.[0] ?? 'variados';
  const sampleNames = collection.slice(0, 5).map((p) => p.name).join(', ');

  return `## Análisis de tu colección (modo offline)

Tu colección tiene **${collection.length} Pokémon**. Gemini no está disponible temporalmente, pero aquí tienes un resumen basado en tus datos:

### Distribución de tipos
${topTypes.map(([type, count]) => `- **${type}**: ${count}`).join('\n') || '- Aún no hay suficientes datos de tipos'}

### Observaciones
- Tu tipo más frecuente es **${dominantType}**.
- Algunos Pokémon de tu colección: ${sampleNames}.

### Sugerencia
Intenta generar el análisis con IA nuevamente en unos minutos, cuando la demanda de Gemini baje.

> Tip: puedes cambiar \`GEMINI_MODEL=gemini-flash-lite-latest\` en Render si los errores 503 persisten.`;
}

export class GeminiProvider implements AiProvider {
  readonly info = {
    name: 'Google Gemini',
    model: resolveModel(env.GEMINI_MODEL),
  };

  private client: GoogleGenerativeAI;

  constructor() {
    this.client = new GoogleGenerativeAI(env.GEMINI_API_KEY!);
  }

  private getModel(modelName: string): GenerativeModel {
    return this.client.getGenerativeModel({ model: resolveModel(modelName) });
  }

  private async generateWithFallback<T>(
    operation: string,
    generate: (model: GenerativeModel, modelName: string) => Promise<T>
  ): Promise<T> {
    const models = buildModelChain(resolveModel(env.GEMINI_MODEL));
    let lastError: unknown;

    for (const modelName of models) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const model = this.getModel(modelName);
          const result = await generate(model, modelName);
          if (modelName !== resolveModel(env.GEMINI_MODEL)) {
            console.log(`✅ Gemini ${operation} completado con modelo alternativo: ${modelName}`);
          }
          return result;
        } catch (error) {
          lastError = error;

          if (!isRetryableGeminiError(error)) {
            throw new Error(toUserFriendlyGeminiError(error));
          }

          console.warn(
            `⚠️ Gemini ${operation} falló (${modelName}, intento ${attempt + 1}):`,
            error instanceof Error ? error.message : error
          );

          if (attempt === 0) {
            await sleep(1000);
          }
        }
      }
    }

    throw new Error(toUserFriendlyGeminiError(lastError));
  }

  async generateCollectionInsights(collection: CollectionPokemon[]): Promise<string> {
    if (collection.length === 0) {
      return 'Tu colección está vacía. ¡Explora el Pokédex y agrega tus Pokémon favoritos para recibir recomendaciones personalizadas!';
    }

    const typeCount = collection.reduce<Record<string, number>>((acc, p) => {
      p.types.forEach((t) => {
        acc[t] = (acc[t] || 0) + 1;
      });
      return acc;
    }, {});

    const prompt = `Eres un experto en Pokémon. Analiza la siguiente colección de un entrenador y proporciona insights útiles en español.

Colección (${collection.length} Pokémon):
${collection.map((p) => `- ${p.name} (${p.types.join(', ')})`).join('\n')}

Distribución de tipos: ${JSON.stringify(typeCount)}

Proporciona un análisis conciso (máximo 250 palabras) que incluya:
1. Fortalezas y debilidades de la colección según tipos
2. 2-3 Pokémon sugeridos para complementar la colección (solo nombres en inglés)
3. Una curiosidad interesante sobre uno de los Pokémon de la colección

Responde en formato markdown con secciones claras.`;

    try {
      const result = await this.generateWithFallback('insights', async (model) => {
        const response = await model.generateContent(prompt);
        return response.response.text() || 'No se pudo generar el análisis.';
      });

      return result;
    } catch {
      console.warn('⚠️ Gemini no disponible, usando análisis offline de colección');
      return generateOfflineCollectionInsights(collection, typeCount);
    }
  }

  async identifyPokemonFromImage(imageBase64: string, mimeType: string) {
    const result = await this.generateWithFallback('identify', async (model) => {
      const response = await model.generateContent([
        IDENTIFY_PROMPT,
        {
          inlineData: {
            mimeType,
            data: imageBase64,
          },
        },
      ]);

      const content = response.response.text();
      try {
        return parseIdentificationJson(content);
      } catch {
        throw new Error('No se pudo interpretar la respuesta de Gemini');
      }
    });

    return result;
  }

  async comparePokemon(pokemon1: PokemonCompareData, pokemon2: PokemonCompareData) {
    const prompt = `Compara estos dos Pokémon en español de forma concisa (máximo 200 palabras):

**${pokemon1.name}** - Tipos: ${pokemon1.types.join(', ')}
Stats: ${pokemon1.stats.map((s) => `${s.name}: ${s.value}`).join(', ')}

**${pokemon2.name}** - Tipos: ${pokemon2.types.join(', ')}
Stats: ${pokemon2.stats.map((s) => `${s.name}: ${s.value}`).join(', ')}

Incluye: ventajas de cada uno, quién ganaría en combate y para qué situación es mejor cada Pokémon.`;

    return this.generateWithFallback('compare', async (model) => {
      const response = await model.generateContent(prompt);
      return response.response.text() || 'No se pudo generar la comparación.';
    });
  }
}
