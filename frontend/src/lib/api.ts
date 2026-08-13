const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

class ApiClient {
  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const token = this.getToken();
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Error en la solicitud');
    }

    return data as T;
  }

  // Auth
  register(email: string, password: string, name: string) {
    return this.request<import('@/types').AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
  }

  login(email: string, password: string) {
    return this.request<import('@/types').AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  getProfile() {
    return this.request<import('@/types').User>('/auth/profile');
  }

  // Pokemon
  listPokemon(offset = 0, limit = 20) {
    return this.request<{ count: number; results: import('@/types').PokemonSummary[] }>(
      `/pokemon?offset=${offset}&limit=${limit}`
    );
  }

  searchPokemon(query: string) {
    return this.request<{ results: import('@/types').PokemonSummary[] }>(
      `/pokemon/search?q=${encodeURIComponent(query)}`
    );
  }

  getPokemon(idOrName: string | number) {
    return this.request<import('@/types').PokemonDetail>(`/pokemon/${idOrName}`);
  }

  // Collection
  getCollection() {
    return this.request<{ count: number; items: import('@/types').CollectionItem[] }>(
      '/collection'
    );
  }

  getCollectionStats() {
    return this.request<import('@/types').CollectionStats>('/collection/stats');
  }

  addToCollection(pokemonId: number, notes?: string) {
    return this.request<{ message: string; item: import('@/types').CollectionItem }>(
      '/collection',
      {
        method: 'POST',
        body: JSON.stringify({ pokemonId, notes }),
      }
    );
  }

  removeFromCollection(pokemonId: number) {
    return this.request<{ message: string }>(`/collection/${pokemonId}`, {
      method: 'DELETE',
    });
  }

  // AI
  getAiStatus() {
    return this.request<import('@/types').AiStatus>('/ai/status');
  }

  getCollectionInsights() {
    return this.request<{ collectionSize: number; insights: string; generatedAt: string }>(
      '/ai/insights'
    );
  }

  comparePokemon(pokemonId1: number, pokemonId2: number) {
    return this.request<{
      pokemon1: { id: number; name: string; image: string | null };
      pokemon2: { id: number; name: string; image: string | null };
      comparison: string;
    }>('/ai/compare', {
      method: 'POST',
      body: JSON.stringify({ pokemonId1, pokemonId2 }),
    });
  }

  identifyPokemon(image: string, mimeType: string) {
    return this.request<{
      identification: { pokemonName: string; confidence: string; description: string };
      pokemon: import('@/types').PokemonDetail | null;
    }>('/ai/identify', {
      method: 'POST',
      body: JSON.stringify({ image, mimeType }),
    });
  }

  identifyAndAdd(image: string, mimeType: string) {
    return this.request<{
      message: string;
      identification: { pokemonName: string; confidence: string; description: string };
      pokemon: import('@/types').PokemonDetail;
      item?: import('@/types').CollectionItem;
      alreadyInCollection?: boolean;
    }>('/ai/identify-and-add', {
      method: 'POST',
      body: JSON.stringify({ image, mimeType }),
    });
  }
}

export const api = new ApiClient();
