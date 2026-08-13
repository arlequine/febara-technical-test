'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AppLayout } from '@/components/AppLayout';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { TypeBadge } from '@/components/TypeBadge';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { CollectionStats } from '@/types';
import { capitalize } from '@/lib/utils';
import { BookOpen, Heart, Sparkles, TrendingUp } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<CollectionStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api
      .getCollectionStats()
      .then(setStats)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <AppLayout>
        <LoadingSpinner />
      </AppLayout>
    );
  }

  const topTypes = stats
    ? Object.entries(stats.typeDistribution)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 5)
    : [];

  return (
    <AppLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          ¡Bienvenido, {user?.name}!
        </h1>
        <p className="mt-1 text-gray-500">
          Gestiona tu colección de Pokémon y descubre nuevos compañeros
        </p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-100 p-3">
              <Heart className="text-red-500" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total en colección</p>
              <p className="text-2xl font-bold text-gray-900">
                {stats?.totalPokemon ?? 0}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3">
              <TrendingUp className="text-blue-500" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Tipos únicos</p>
              <p className="text-2xl font-bold text-gray-900">
                {Object.keys(stats?.typeDistribution ?? {}).length}
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/pokedex"
          className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-100 p-3">
              <BookOpen className="text-green-500" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Explorar</p>
              <p className="font-bold text-gray-900">Pokédex</p>
            </div>
          </div>
        </Link>

        <Link
          href="/ai"
          className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-100 p-3">
              <Sparkles className="text-purple-500" size={24} />
            </div>
            <div>
              <p className="text-sm text-gray-500">Análisis</p>
              <p className="font-bold text-gray-900">IA Assistant</p>
            </div>
          </div>
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-gray-900">
            Distribución por tipos
          </h2>
          {topTypes.length > 0 ? (
            <div className="space-y-3">
              {topTypes.map(([type, count]) => (
                <div key={type} className="flex items-center justify-between">
                  <TypeBadge type={type} />
                  <span className="text-sm font-medium text-gray-600">{count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">
              Agrega Pokémon a tu colección para ver estadísticas
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-bold text-gray-900">
            Agregados recientemente
          </h2>
          {stats?.recentAdditions && stats.recentAdditions.length > 0 ? (
            <div className="space-y-3">
              {stats.recentAdditions.map((item) => (
                <div key={item.name} className="flex items-center gap-3">
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.name}
                      width={40}
                      height={40}
                      className="rounded-lg bg-gray-50"
                    />
                  )}
                  <div>
                    <p className="font-medium text-gray-900">
                      {capitalize(item.name)}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(item.addedAt).toLocaleDateString('es-ES')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">
              Aún no has agregado Pokémon.{' '}
              <Link href="/pokedex" className="text-red-600 hover:underline">
                Explora el Pokédex
              </Link>
            </p>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
