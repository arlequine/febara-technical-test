'use client';

import { useEffect, useState, useCallback } from 'react';
import { Search } from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { PokemonCard } from '@/components/PokemonCard';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { api } from '@/lib/api';
import { PokemonSummary } from '@/types';

export default function PokedexPage() {
  const [pokemon, setPokemon] = useState<PokemonSummary[]>([]);
  const [collectionIds, setCollectionIds] = useState<Set<number>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [offset, setOffset] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [message, setMessage] = useState('');
  const limit = 20;

  const loadCollection = useCallback(async () => {
    try {
      const data = await api.getCollection();
      setCollectionIds(new Set(data.items.map((i) => i.pokemonId)));
    } catch {
      // User might not have collection yet
    }
  }, []);

  const loadPokemon = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await api.listPokemon(offset, limit);
      setPokemon(data.results);
      setTotalCount(data.count);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [offset]);

  useEffect(() => {
    loadCollection();
  }, [loadCollection]);

  useEffect(() => {
    if (!searchQuery) {
      loadPokemon();
    }
  }, [loadPokemon, searchQuery]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      loadPokemon();
      return;
    }

    setIsSearching(true);
    try {
      const data = await api.searchPokemon(searchQuery);
      setPokemon(data.results);
      setTotalCount(data.results.length);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleAdd = async (pokemonId: number) => {
    try {
      const result = await api.addToCollection(pokemonId);
      setCollectionIds((prev) => {
        const next = new Set(prev);
        next.add(pokemonId);
        return next;
      });
      setMessage(result.message);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Error al agregar');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  const totalPages = Math.ceil(totalCount / limit);
  const currentPage = Math.floor(offset / limit) + 1;

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Pokédex</h1>
        <p className="mt-1 text-gray-500">
          Explora y agrega Pokémon a tu colección
        </p>
      </div>

      <form onSubmit={handleSearch} className="mb-6">
        <div className="relative max-w-md">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={20}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar Pokémon por nombre..."
            className="w-full rounded-xl border border-gray-300 py-3 pl-10 pr-4 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20"
          />
        </div>
      </form>

      {message && (
        <div className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {isLoading || isSearching ? (
        <LoadingSpinner message="Cargando Pokémon..." />
      ) : pokemon.length === 0 ? (
        <p className="py-16 text-center text-gray-500">
          No se encontraron Pokémon
        </p>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {pokemon.map((p) => (
              <PokemonCard
                key={p.id}
                pokemon={p}
                showAddButton
                onAdd={() => handleAdd(p.id)}
                isInCollection={collectionIds.has(p.id)}
              />
            ))}
          </div>

          {!searchQuery && totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                onClick={() => setOffset(Math.max(0, offset - limit))}
                disabled={offset === 0}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Anterior
              </button>
              <span className="text-sm text-gray-500">
                Página {currentPage} de {totalPages}
              </span>
              <button
                onClick={() => setOffset(offset + limit)}
                disabled={offset + limit >= totalCount}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Siguiente
              </button>
            </div>
          )}
        </>
      )}
    </AppLayout>
  );
}
