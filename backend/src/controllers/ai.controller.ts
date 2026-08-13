import { Response } from 'express';
import { z } from 'zod';
import { CollectionItem } from '../models/CollectionItem';
import * as aiService from '../services/ai.service';
import * as pokeApiService from '../services/pokeapi.service';
import { AuthRequest } from '../types';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../middleware/errorHandler';

export const getAiStatus = asyncHandler(async (_req: AuthRequest, res: Response) => {
  res.json(aiService.checkAiAvailability());
});

export const getCollectionInsights = asyncHandler(async (req: AuthRequest, res: Response) => {
  const items = await CollectionItem.find({ userId: req.user!.userId });

  const collection = items.map((item) => ({
    name: item.pokemonName,
    types: item.pokemonTypes,
  }));

  const insights = await aiService.generateCollectionInsights(collection);

  res.json({
    collectionSize: items.length,
    insights,
    generatedAt: new Date().toISOString(),
  });
});

const compareSchema = z.object({
  pokemonId1: z.number().int().positive(),
  pokemonId2: z.number().int().positive(),
});

export const comparePokemon = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { pokemonId1, pokemonId2 } = compareSchema.parse(req.body);

  const [p1, p2] = await Promise.all([
    pokeApiService.getPokemonById(pokemonId1),
    pokeApiService.getPokemonById(pokemonId2),
  ]);

  const comparison = await aiService.comparePokemon(
    { name: p1.name, types: p1.types, stats: p1.stats },
    { name: p2.name, types: p2.types, stats: p2.stats }
  );

  res.json({
    pokemon1: { id: p1.id, name: p1.name, image: p1.image },
    pokemon2: { id: p2.id, name: p2.name, image: p2.image },
    comparison,
  });
});

const identifySchema = z.object({
  image: z.string().min(1, 'Imagen requerida'),
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp', 'image/gif']).default('image/jpeg'),
});

export const identifyPokemon = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { image, mimeType } = identifySchema.parse(req.body);

  const result = await aiService.identifyPokemonFromImage(image, mimeType);

  let pokemonDetails = null;
  try {
    pokemonDetails = await pokeApiService.getPokemonByName(result.pokemonName);
  } catch {
    // Pokémon identificado pero no encontrado en PokéAPI
  }

  res.json({
    identification: result,
    pokemon: pokemonDetails,
  });
});

export const identifyAndAdd = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { image, mimeType } = identifySchema.parse(req.body);

  const result = await aiService.identifyPokemonFromImage(image, mimeType);

  if (!result.pokemonName) {
    throw new AppError(400, 'No se pudo identificar un Pokémon en la imagen');
  }

  const pokemon = await pokeApiService.getPokemonByName(result.pokemonName);

  const existing = await CollectionItem.findOne({
    userId: req.user!.userId,
    pokemonId: pokemon.id,
  });

  if (existing) {
    res.json({
      message: `${pokemon.name} ya está en tu colección`,
      identification: result,
      pokemon,
      alreadyInCollection: true,
    });
    return;
  }

  const item = await CollectionItem.create({
    userId: req.user!.userId,
    pokemonId: pokemon.id,
    pokemonName: pokemon.name,
    pokemonImage: pokemon.image,
    pokemonTypes: pokemon.types,
    notes: `Identificado por IA: ${result.description}`,
  });

  res.status(201).json({
    message: `${pokemon.name} identificado y agregado a tu colección`,
    identification: result,
    pokemon,
    item,
  });
});
