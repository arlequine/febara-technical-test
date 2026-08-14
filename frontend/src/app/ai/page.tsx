'use client';

import { useEffect, useState, useRef } from 'react';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import { Sparkles, Upload, GitCompare, Brain, AlertCircle } from 'lucide-react';
import { AppLayout } from '@/components/AppLayout';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { AiProcessingLoader } from '@/components/AiProcessingLoader';
import { api } from '@/lib/api';
import { AiStatus } from '@/types';
import { capitalize } from '@/lib/utils';
import { useToast } from '@/context/ToastContext';

type Tab = 'insights' | 'compare' | 'identify';

export default function AiPage() {
  const { success, error: toastError, info } = useToast();
  const [aiStatus, setAiStatus] = useState<AiStatus | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('insights');
  const [isLoading, setIsLoading] = useState(true);

  // Insights
  const [insights, setInsights] = useState('');
  const [insightsLoading, setInsightsLoading] = useState(false);

  // Compare
  const [compareId1, setCompareId1] = useState('');
  const [compareId2, setCompareId2] = useState('');
  const [comparison, setComparison] = useState('');
  const [compareLoading, setCompareLoading] = useState(false);

  // Identify
  const [preview, setPreview] = useState<string | null>(null);
  const [identifyResult, setIdentifyResult] = useState<{
    identification: { pokemonName: string; confidence: string; description: string };
    pokemon: import('@/types').PokemonDetail | null;
  } | null>(null);
  const [identifyLoading, setIdentifyLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api
      .getAiStatus()
      .then(setAiStatus)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const handleGenerateInsights = async () => {
    setInsightsLoading(true);
    setInsights('');
    try {
      const data = await api.getCollectionInsights();
      setInsights(data.insights);
      success('Análisis generado correctamente');
    } catch (err) {
      toastError(err instanceof Error ? err.message : 'Error al generar insights');
    } finally {
      setInsightsLoading(false);
    }
  };

  const handleCompare = async (e: React.FormEvent) => {
    e.preventDefault();
    setCompareLoading(true);
    setComparison('');
    try {
      const data = await api.comparePokemon(Number(compareId1), Number(compareId2));
      setComparison(data.comparison);
      success('Comparación generada');
    } catch (err) {
      toastError(err instanceof Error ? err.message : 'Error al comparar');
    } finally {
      setCompareLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);
    setIdentifyResult(null);
  };

  const handleIdentify = async (addToCollection = false) => {
    if (!fileInputRef.current?.files?.[0]) return;

    const file = fileInputRef.current.files[0];
    setIdentifyLoading(true);
    setIdentifyResult(null);
    try {
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = reader.result as string;
          resolve(result.split(',')[1]);
        };
        reader.readAsDataURL(file);
      });

      if (addToCollection) {
        const addResult = await api.identifyAndAdd(base64, file.type);
        setIdentifyResult(addResult);
        if (addResult.alreadyInCollection) {
          info(addResult.message);
        } else {
          success(addResult.message);
        }
      } else {
        const identifyResult = await api.identifyPokemon(base64, file.type);
        setIdentifyResult(identifyResult);
        success(`Pokémon identificado: ${capitalize(identifyResult.identification.pokemonName)}`);
      }
    } catch (err) {
      toastError(err instanceof Error ? err.message : 'Error al identificar');
    } finally {
      setIdentifyLoading(false);
    }
  };

  if (isLoading) {
    return (
      <AppLayout>
        <LoadingSpinner />
      </AppLayout>
    );
  }

  const tabs: { id: Tab; label: string; icon: typeof Sparkles }[] = [
    { id: 'insights', label: 'Análisis de colección', icon: Brain },
    { id: 'compare', label: 'Comparar Pokémon', icon: GitCompare },
    { id: 'identify', label: 'Identificar imagen', icon: Upload },
  ];

  return (
    <AppLayout>
      <div className="mb-6">
        <h1 className="flex items-center gap-2 text-3xl font-bold text-gray-900">
          <Sparkles className="text-purple-500" />
          IA Assistant
        </h1>
        <p className="mt-1 text-gray-500">
          Funcionalidades bonus con inteligencia artificial
        </p>
      </div>

      {!aiStatus?.enabled && (
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <AlertCircle className="mt-0.5 shrink-0 text-amber-600" size={20} />
          <div>
            <p className="font-medium text-amber-800">IA no configurada</p>
            <p className="mt-1 text-sm text-amber-700">
              {aiStatus?.message ?? 'Configura un proveedor de IA en backend/.env'}
            </p>
            <p className="mt-2 text-sm text-amber-700">
              Recomendado: <code className="rounded bg-amber-100 px-1">AI_PROVIDER=gemini</code> +{' '}
              <code className="rounded bg-amber-100 px-1">GEMINI_API_KEY</code> (gratis en{' '}
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="underline"
              >
                Google AI Studio
              </a>
              )
            </p>
          </div>
        </div>
      )}

      {aiStatus?.enabled && (
        <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
          Proveedor activo: <strong>{aiStatus.provider}</strong> ({aiStatus.model})
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
              activeTab === id
                ? 'bg-purple-500 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        {activeTab === 'insights' && (
          <div>
            <h2 className="mb-2 text-lg font-bold text-gray-900">
              Análisis inteligente de tu colección
            </h2>
            <p className="mb-4 text-sm text-gray-500">
              Obtén recomendaciones personalizadas, análisis de tipos y curiosidades sobre tus
              Pokémon usando el proveedor de IA configurado.
            </p>
            <button
              onClick={handleGenerateInsights}
              disabled={!aiStatus?.enabled || insightsLoading}
              className="rounded-xl bg-purple-500 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-purple-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {insightsLoading ? 'Analizando...' : 'Generar análisis'}
            </button>
            {insightsLoading && (
              <AiProcessingLoader message="Generando análisis de tu colección..." />
            )}
            {!insightsLoading && insights && (
              <div className="prose-ai mt-6 rounded-xl bg-gray-50 p-6">
                <ReactMarkdown>{insights}</ReactMarkdown>
              </div>
            )}
          </div>
        )}

        {activeTab === 'compare' && (
          <div>
            <h2 className="mb-2 text-lg font-bold text-gray-900">
              Comparación inteligente
            </h2>
            <p className="mb-4 text-sm text-gray-500">
              Compara dos Pokémon usando análisis de IA basado en sus estadísticas y tipos.
            </p>
            <form onSubmit={handleCompare} className="flex flex-wrap items-end gap-4">
              <div>
                <label className="mb-1 block text-sm text-gray-600">
                  Pokémon 1 (ID)
                </label>
                <input
                  type="number"
                  value={compareId1}
                  onChange={(e) => setCompareId1(e.target.value)}
                  required
                  min={1}
                  placeholder="ej: 25"
                  className="w-32 rounded-lg border border-gray-300 px-3 py-2 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm text-gray-600">
                  Pokémon 2 (ID)
                </label>
                <input
                  type="number"
                  value={compareId2}
                  onChange={(e) => setCompareId2(e.target.value)}
                  required
                  min={1}
                  placeholder="ej: 6"
                  className="w-32 rounded-lg border border-gray-300 px-3 py-2 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                />
              </div>
              <button
                type="submit"
                disabled={!aiStatus?.enabled || compareLoading}
                className="rounded-xl bg-purple-500 px-6 py-2 text-sm font-medium text-white hover:bg-purple-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {compareLoading ? 'Comparando...' : 'Comparar'}
              </button>
            </form>
            {compareLoading && (
              <AiProcessingLoader message="Comparando Pokémon..." />
            )}
            {!compareLoading && comparison && (
              <div className="prose-ai mt-6 rounded-xl bg-gray-50 p-6">
                <ReactMarkdown>{comparison}</ReactMarkdown>
              </div>
            )}
          </div>
        )}

        {activeTab === 'identify' && (
          <div>
            <h2 className="mb-2 text-lg font-bold text-gray-900">
              Identificación por imagen (LMM)
            </h2>
            <p className="mb-4 text-sm text-gray-500">
              Sube una imagen de un Pokémon y la IA lo identificará automáticamente usando visión
              multimodal (Gemini, Claude u OpenAI según configuración).
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="mb-4 block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-purple-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-purple-700 hover:file:bg-purple-100"
            />

            {preview && (
              <div className="mb-4">
                <Image
                  src={preview}
                  alt="Preview"
                  width={200}
                  height={200}
                  className="rounded-xl border border-gray-200 object-contain"
                />
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => handleIdentify(false)}
                disabled={!aiStatus?.enabled || !preview || identifyLoading}
                className="rounded-xl bg-purple-500 px-6 py-2.5 text-sm font-medium text-white hover:bg-purple-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {identifyLoading ? 'Identificando...' : 'Identificar'}
              </button>
              <button
                onClick={() => handleIdentify(true)}
                disabled={!aiStatus?.enabled || !preview || identifyLoading}
                className="rounded-xl border border-purple-500 px-6 py-2.5 text-sm font-medium text-purple-600 hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Identificar y agregar a colección
              </button>
            </div>

            {identifyLoading && (
              <AiProcessingLoader message="Analizando imagen con visión IA..." />
            )}

            {!identifyLoading && identifyResult && (
              <div className="mt-6 rounded-xl bg-gray-50 p-6">
                <p className="text-lg font-bold text-gray-900">
                  {capitalize(identifyResult.identification.pokemonName)}
                </p>
                <p className="text-sm text-gray-500">
                  Confianza: {identifyResult.identification.confidence}
                </p>
                <p className="mt-2 text-gray-700">
                  {identifyResult.identification.description}
                </p>
                {identifyResult.pokemon?.image && (
                  <Image
                    src={identifyResult.pokemon.image}
                    alt={identifyResult.pokemon.name}
                    width={120}
                    height={120}
                    className="mt-4 object-contain"
                  />
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
