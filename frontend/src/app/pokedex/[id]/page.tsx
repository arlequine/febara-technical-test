'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Heart } from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { TypeBadge } from '@/components/TypeBadge';
import { api } from '@/lib/api';
import { PokemonDetail } from '@/types';
import { capitalize, formatStatName } from '@/lib/utils';

export default function PokemonDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [pokemon, setPokemon] = useState<PokemonDetail | null>(null);
  const [isInCollection, setIsInCollection] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const [pokemonData, collectionData] = await Promise.all([
          api.getPokemon(id),
          api.getCollection(),
        ]);
        setPokemon(pokemonData);
        setIsInCollection(
          collectionData.items.some((i) => i.pokemonId === pokemonData.id)
        );
      } catch {
        router.push('/pokedex');
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, [id, router]);

  const handleToggleCollection = async () => {
    if (!pokemon) return;

    try {
      if (isInCollection) {
        const result = await api.removeFromCollection(pokemon.id);
        setIsInCollection(false);
        setMessage(result.message);
      } else {
        const result = await api.addToCollection(pokemon.id);
        setIsInCollection(true);
        setMessage(result.message);
      }
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Error');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  if (isLoading || !pokemon) {
    return (
      <AppLayout>
        <LoadingSpinner />
      </AppLayout>
    );
  }

  const maxStat = Math.max(...pokemon.stats.map((s) => s.value));

  return (
    <AppLayout>
      <Link
        href="/pokedex"
        className="mb-6 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
      >
        <ArrowLeft size={16} />
        Volver al Pokédex
      </Link>

      {message && (
        <div className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="bg-gradient-to-b from-red-50 to-white px-6 py-8 text-center">
          {pokemon.image && (
            <Image
              src={pokemon.image}
              alt={pokemon.name}
              width={200}
              height={200}
              className="mx-auto object-contain"
              priority
            />
          )}
          <p className="mt-2 text-sm text-gray-400">
            #{String(pokemon.id).padStart(3, '0')}
          </p>
          <h1 className="text-3xl font-bold text-gray-900">
            {capitalize(pokemon.name)}
          </h1>
          <div className="mt-3 flex justify-center gap-2">
            {pokemon.types.map((type) => (
              <TypeBadge key={type} type={type} />
            ))}
          </div>
        </div>

        <div className="grid gap-6 p-6 md:grid-cols-2">
          <div>
            <h2 className="mb-3 text-lg font-bold text-gray-900">Información</h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between rounded-lg bg-gray-50 px-4 py-2">
                <dt className="text-gray-500">Altura</dt>
                <dd className="font-medium">{(pokemon.height / 10).toFixed(1)} m</dd>
              </div>
              <div className="flex justify-between rounded-lg bg-gray-50 px-4 py-2">
                <dt className="text-gray-500">Peso</dt>
                <dd className="font-medium">{(pokemon.weight / 10).toFixed(1)} kg</dd>
              </div>
              <div className="flex justify-between rounded-lg bg-gray-50 px-4 py-2">
                <dt className="text-gray-500">Habilidades</dt>
                <dd className="font-medium">{pokemon.abilities.map(capitalize).join(', ')}</dd>
              </div>
            </dl>
          </div>

          <div>
            <h2 className="mb-3 text-lg font-bold text-gray-900">Estadísticas</h2>
            <div className="space-y-2">
              {pokemon.stats.map((stat) => (
                <div key={stat.name}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="text-gray-500">{formatStatName(stat.name)}</span>
                    <span className="font-medium">{stat.value}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-red-500 transition-all"
                      style={{ width: `${(stat.value / maxStat) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-gray-100 p-6">
          <button
            onClick={handleToggleCollection}
            className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 font-medium transition-colors ${
              isInCollection
                ? 'bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600'
                : 'bg-red-500 text-white hover:bg-red-600'
            }`}
          >
            <Heart size={20} fill={isInCollection ? 'currentColor' : 'none'} />
            {isInCollection ? 'Quitar de mi colección' : 'Agregar a mi colección'}
          </button>
        </div>
      </div>
    </AppLayout>
  );
}
