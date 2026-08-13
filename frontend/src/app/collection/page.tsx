'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Trash2 } from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { TypeBadge } from '@/components/TypeBadge';
import { api } from '@/lib/api';
import { CollectionItem } from '@/types';
import { capitalize } from '@/lib/utils';

export default function CollectionPage() {
  const [items, setItems] = useState<CollectionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState('');

  const loadCollection = async () => {
    try {
      const data = await api.getCollection();
      setItems(data.items);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCollection();
  }, []);

  const handleRemove = async (pokemonId: number) => {
    try {
      const result = await api.removeFromCollection(pokemonId);
      setItems((prev) => prev.filter((i) => i.pokemonId !== pokemonId));
      setMessage(result.message);
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Error al eliminar');
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Mi Colección</h1>
        <p className="mt-1 text-gray-500">
          {items.length} Pokémon en tu colección
        </p>
      </div>

      {message && (
        <div className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {isLoading ? (
        <LoadingSpinner />
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center">
          <p className="text-gray-500">Tu colección está vacía</p>
          <Link
            href="/pokedex"
            className="mt-4 inline-block rounded-lg bg-red-500 px-6 py-2 text-sm font-medium text-white hover:bg-red-600"
          >
            Explorar Pokédex
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item._id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
            >
              <Link href={`/pokedex/${item.pokemonId}`}>
                <div className="flex h-36 items-center justify-center bg-gradient-to-b from-gray-50 to-white p-4">
                  {item.pokemonImage && (
                    <Image
                      src={item.pokemonImage}
                      alt={item.pokemonName}
                      width={100}
                      height={100}
                      className="object-contain"
                    />
                  )}
                </div>
              </Link>
              <div className="p-4">
                <Link href={`/pokedex/${item.pokemonId}`}>
                  <h3 className="font-bold text-gray-900 hover:text-red-600">
                    {capitalize(item.pokemonName)}
                  </h3>
                </Link>
                <div className="mt-2 flex flex-wrap gap-1">
                  {item.pokemonTypes.map((type) => (
                    <TypeBadge key={type} type={type} size="sm" />
                  ))}
                </div>
                {item.notes && (
                  <p className="mt-2 text-xs text-gray-400 line-clamp-2">
                    {item.notes}
                  </p>
                )}
                <button
                  onClick={() => handleRemove(item.pokemonId)}
                  className="mt-3 flex w-full items-center justify-center gap-1 rounded-lg border border-red-200 py-2 text-sm text-red-600 transition-colors hover:bg-red-50"
                >
                  <Trash2 size={14} />
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
