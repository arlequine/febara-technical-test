import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '../../config/env';
import {
  AiProvider,
  CollectionPokemon,
  IDENTIFY_PROMPT,
  parseIdentificationJson,
  PokemonCompareData,
} from './types';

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

export class GeminiProvider implements AiProvider {
  readonly info = {
    name: 'Google Gemini',
    model: resolveModel(env.GEMINI_MODEL),
  };

  private client: GoogleGenerativeAI;

  constructor() {
    this.client = new GoogleGenerativeAI(env.GEMINI_API_KEY!);
  }

  private getModel() {
    const model = resolveModel(env.GEMINI_MODEL);
    return this.client.getGenerativeModel({ model });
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

    const result = await this.getModel().generateContent(prompt);
    return result.response.text() || 'No se pudo generar el análisis.';
  }

  async identifyPokemonFromImage(imageBase64: string, mimeType: string) {
    const result = await this.getModel().generateContent([
      IDENTIFY_PROMPT,
      {
        inlineData: {
          mimeType,
          data: imageBase64,
        },
      },
    ]);

    const content = result.response.text();
    try {
      return parseIdentificationJson(content);
    } catch {
      throw new Error('No se pudo interpretar la respuesta de Gemini');
    }
  }

  async comparePokemon(pokemon1: PokemonCompareData, pokemon2: PokemonCompareData) {
    const prompt = `Compara estos dos Pokémon en español de forma concisa (máximo 200 palabras):

**${pokemon1.name}** - Tipos: ${pokemon1.types.join(', ')}
Stats: ${pokemon1.stats.map((s) => `${s.name}: ${s.value}`).join(', ')}

**${pokemon2.name}** - Tipos: ${pokemon2.types.join(', ')}
Stats: ${pokemon2.stats.map((s) => `${s.name}: ${s.value}`).join(', ')}

Incluye: ventajas de cada uno, quién ganaría en combate y para qué situación es mejor cada Pokémon.`;

    const result = await this.getModel().generateContent(prompt);
    return result.response.text() || 'No se pudo generar la comparación.';
  }
}
