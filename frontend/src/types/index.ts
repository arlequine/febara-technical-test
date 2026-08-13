export interface User {
  id: string;
  email: string;
  name: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface PokemonSummary {
  id: number;
  name: string;
  image: string | null;
  types: string[];
}

export interface PokemonDetail extends PokemonSummary {
  height: number;
  weight: number;
  stats: Array<{ name: string; value: number }>;
  abilities: string[];
}

export interface CollectionItem {
  _id: string;
  pokemonId: number;
  pokemonName: string;
  pokemonImage: string | null;
  pokemonTypes: string[];
  notes?: string;
  addedAt: string;
}

export interface CollectionStats {
  totalPokemon: number;
  typeDistribution: Record<string, number>;
  recentAdditions: Array<{
    name: string;
    image: string | null;
    addedAt: string;
  }>;
}

export interface AiStatus {
  enabled: boolean;
  message: string;
  provider: string;
  model: string;
  availableProviders: string[];
}

export interface ApiError {
  message: string;
  errors?: Array<{ field: string; message: string }>;
}
