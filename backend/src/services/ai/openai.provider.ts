import OpenAI from 'openai';
import { env } from '../../config/env';
import {
  AiProvider,
  CollectionPokemon,
  IDENTIFY_PROMPT,
  parseIdentificationJson,
  PokemonCompareData,
} from './types';

export class OpenAiProvider implements AiProvider {
  readonly info = {
    name: 'OpenAI',
    model: env.OPENAI_MODEL,
  };

  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({ apiKey: env.OPENAI_API_KEY! });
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

    const response = await this.client.chat.completions.create({
      model: env.OPENAI_MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 600,
      temperature: 0.7,
    });

    return response.choices[0]?.message?.content ?? 'No se pudo generar el análisis.';
  }

  async identifyPokemonFromImage(imageBase64: string, mimeType: string) {
    const response = await this.client.chat.completions.create({
      model: env.OPENAI_MODEL,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: IDENTIFY_PROMPT },
            {
              type: 'image_url',
              image_url: { url: `data:${mimeType};base64,${imageBase64}` },
            },
          ],
        },
      ],
      max_tokens: 300,
    });

    const content = response.choices[0]?.message?.content ?? '';

    try {
      return parseIdentificationJson(content);
    } catch {
      throw new Error('No se pudo interpretar la respuesta de OpenAI');
    }
  }

  async comparePokemon(pokemon1: PokemonCompareData, pokemon2: PokemonCompareData) {
    const prompt = `Compara estos dos Pokémon en español de forma concisa (máximo 200 palabras):

**${pokemon1.name}** - Tipos: ${pokemon1.types.join(', ')}
Stats: ${pokemon1.stats.map((s) => `${s.name}: ${s.value}`).join(', ')}

**${pokemon2.name}** - Tipos: ${pokemon2.types.join(', ')}
Stats: ${pokemon2.stats.map((s) => `${s.name}: ${s.value}`).join(', ')}

Incluye: ventajas de cada uno, quién ganaría en combate y para qué situación es mejor cada Pokémon.`;

    const response = await this.client.chat.completions.create({
      model: env.OPENAI_MODEL,
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 400,
      temperature: 0.7,
    });

    return response.choices[0]?.message?.content ?? 'No se pudo generar la comparación.';
  }
}
