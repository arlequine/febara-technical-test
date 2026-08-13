export interface CollectionPokemon {
  name: string;
  types: string[];
}

export interface PokemonCompareData {
  name: string;
  types: string[];
  stats: Array<{ name: string; value: number }>;
}

export interface IdentificationResult {
  pokemonName: string;
  confidence: string;
  description: string;
}

export interface AiProviderInfo {
  name: string;
  model: string;
}

export interface AiProvider {
  readonly info: AiProviderInfo;
  generateCollectionInsights(collection: CollectionPokemon[]): Promise<string>;
  identifyPokemonFromImage(
    imageBase64: string,
    mimeType: string
  ): Promise<IdentificationResult>;
  comparePokemon(pokemon1: PokemonCompareData, pokemon2: PokemonCompareData): Promise<string>;
}

export const IDENTIFY_PROMPT = `Identifica el Pokémon en esta imagen. Responde SOLO con JSON válido en este formato:
{"pokemonName": "nombre en inglés lowercase", "confidence": "alta|media|baja", "description": "breve descripción en español"}`;

export function parseIdentificationJson(content: string): IdentificationResult {
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Invalid identification response');
  }
  return JSON.parse(jsonMatch[0]) as IdentificationResult;
}
