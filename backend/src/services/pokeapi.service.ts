import {
  PokeApiListResponse,
  PokeApiPokemon,
  PokemonDetail,
  PokemonSummary,
} from '../types';
import { AppError } from '../middleware/errorHandler';

const POKEAPI_BASE = 'https://pokeapi.co/api/v2';

function mapPokemonSummary(data: PokeApiPokemon): PokemonSummary {
  return {
    id: data.id,
    name: data.name,
    image:
      data.sprites.other?.['official-artwork']?.front_default ??
      data.sprites.front_default,
    types: data.types.map((t) => t.type.name),
  };
}

function mapPokemonDetail(data: PokeApiPokemon): PokemonDetail {
  return {
    ...mapPokemonSummary(data),
    height: data.height,
    weight: data.weight,
    stats: data.stats.map((s) => ({ name: s.stat.name, value: s.base_stat })),
    abilities: data.abilities.map((a) => a.ability.name),
  };
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url);

  if (!response.ok) {
    if (response.status === 404) {
      throw new AppError(404, 'Pokémon no encontrado');
    }
    throw new AppError(502, 'Error al consultar PokéAPI');
  }

  return response.json() as Promise<T>;
}

export async function listPokemon(
  offset = 0,
  limit = 20
): Promise<{ count: number; results: PokemonSummary[] }> {
  const listData = await fetchJson<PokeApiListResponse>(
    `${POKEAPI_BASE}/pokemon?offset=${offset}&limit=${limit}`
  );

  const pokemonDetails = await Promise.all(
    listData.results.map(async (item) => {
      const id = item.url.split('/').filter(Boolean).pop();
      const data = await fetchJson<PokeApiPokemon>(`${POKEAPI_BASE}/pokemon/${id}`);
      return mapPokemonSummary(data);
    })
  );

  return { count: listData.count, results: pokemonDetails };
}

export async function searchPokemon(query: string): Promise<PokemonSummary[]> {
  const normalizedQuery = query.toLowerCase().trim();

  if (!normalizedQuery) {
    return [];
  }

  try {
    const data = await fetchJson<PokeApiPokemon>(
      `${POKEAPI_BASE}/pokemon/${normalizedQuery}`
    );
    return [mapPokemonSummary(data)];
  } catch (error) {
    if (error instanceof AppError && error.statusCode === 404) {
      const listData = await fetchJson<PokeApiListResponse>(
        `${POKEAPI_BASE}/pokemon?limit=1000`
      );

      const matches = listData.results.filter((p) =>
        p.name.includes(normalizedQuery)
      );

      const limited = matches.slice(0, 20);
      const results = await Promise.all(
        limited.map(async (item) => {
          const id = item.url.split('/').filter(Boolean).pop();
          const data = await fetchJson<PokeApiPokemon>(`${POKEAPI_BASE}/pokemon/${id}`);
          return mapPokemonSummary(data);
        })
      );

      return results;
    }
    throw error;
  }
}

export async function getPokemonById(id: number | string): Promise<PokemonDetail> {
  const data = await fetchJson<PokeApiPokemon>(`${POKEAPI_BASE}/pokemon/${id}`);
  return mapPokemonDetail(data);
}

export async function getPokemonByName(name: string): Promise<PokemonDetail> {
  const data = await fetchJson<PokeApiPokemon>(
    `${POKEAPI_BASE}/pokemon/${name.toLowerCase()}`
  );
  return mapPokemonDetail(data);
}
