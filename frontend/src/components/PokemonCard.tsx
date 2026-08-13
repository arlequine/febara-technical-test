'use client';

import Link from 'next/link';
import Image from 'next/image';
import { PokemonSummary } from '@/types';
import { TypeBadge } from './TypeBadge';
import { capitalize } from '@/lib/utils';

interface PokemonCardProps {
  pokemon: PokemonSummary;
  showAddButton?: boolean;
  onAdd?: () => void;
  isInCollection?: boolean;
}

export function PokemonCard({
  pokemon,
  showAddButton,
  onAdd,
  isInCollection,
}: PokemonCardProps) {
  return (
    <div className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg">
      <Link href={`/pokedex/${pokemon.id}`}>
        <div className="relative flex h-40 items-center justify-center bg-gradient-to-b from-gray-50 to-white p-4">
          {pokemon.image ? (
            <Image
              src={pokemon.image}
              alt={pokemon.name}
              width={120}
              height={120}
              className="object-contain transition-transform group-hover:scale-110"
            />
          ) : (
            <div className="text-4xl text-gray-300">?</div>
          )}
          <span className="absolute right-3 top-3 rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500">
            #{String(pokemon.id).padStart(3, '0')}
          </span>
        </div>
      </Link>

      <div className="p-4">
        <Link href={`/pokedex/${pokemon.id}`}>
          <h3 className="text-lg font-bold text-gray-900 transition-colors group-hover:text-red-600">
            {capitalize(pokemon.name)}
          </h3>
        </Link>
        <div className="mt-2 flex flex-wrap gap-1">
          {pokemon.types.map((type) => (
            <TypeBadge key={type} type={type} size="sm" />
          ))}
        </div>

        {showAddButton && onAdd && (
          <button
            onClick={(e) => {
              e.preventDefault();
              onAdd();
            }}
            disabled={isInCollection}
            className={`mt-3 w-full rounded-lg py-2 text-sm font-medium transition-colors ${
              isInCollection
                ? 'cursor-not-allowed bg-gray-100 text-gray-400'
                : 'bg-red-500 text-white hover:bg-red-600'
            }`}
          >
            {isInCollection ? 'En colección' : 'Agregar'}
          </button>
        )}
      </div>
    </div>
  );
}
