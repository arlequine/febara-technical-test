import { Response } from 'express';
import { z } from 'zod';
import { CollectionItem } from '../models/CollectionItem';
import * as pokeApiService from '../services/pokeapi.service';
import { AuthRequest } from '../types';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../middleware/errorHandler';

const addToCollectionSchema = z.object({
  pokemonId: z.number().int().positive(),
  notes: z.string().max(500).optional(),
});

export const getCollection = asyncHandler(async (req: AuthRequest, res: Response) => {
  const items = await CollectionItem.find({ userId: req.user!.userId }).sort({
    addedAt: -1,
  });

  res.json({
    count: items.length,
    items,
  });
});

export const addToCollection = asyncHandler(async (req: AuthRequest, res: Response) => {
  const data = addToCollectionSchema.parse(req.body);
  const pokemon = await pokeApiService.getPokemonById(data.pokemonId);

  const existing = await CollectionItem.findOne({
    userId: req.user!.userId,
    pokemonId: data.pokemonId,
  });

  if (existing) {
    throw new AppError(409, 'Este Pokémon ya está en tu colección');
  }

  const item = await CollectionItem.create({
    userId: req.user!.userId,
    pokemonId: pokemon.id,
    pokemonName: pokemon.name,
    pokemonImage: pokemon.image,
    pokemonTypes: pokemon.types,
    notes: data.notes,
  });

  res.status(201).json({
    message: `${pokemon.name} agregado a tu colección`,
    item,
  });
});

export const removeFromCollection = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { pokemonId } = req.params;

  const item = await CollectionItem.findOneAndDelete({
    userId: req.user!.userId,
    pokemonId: Number(pokemonId),
  });

  if (!item) {
    throw new AppError(404, 'Pokémon no encontrado en tu colección');
  }

  res.json({ message: `${item.pokemonName} eliminado de tu colección` });
});

export const updateCollectionItem = asyncHandler(async (req: AuthRequest, res: Response) => {
  const { pokemonId } = req.params;
  const notesSchema = z.object({ notes: z.string().max(500).optional() });
  const { notes } = notesSchema.parse(req.body);

  const item = await CollectionItem.findOneAndUpdate(
    { userId: req.user!.userId, pokemonId: Number(pokemonId) },
    { notes },
    { new: true }
  );

  if (!item) {
    throw new AppError(404, 'Pokémon no encontrado en tu colección');
  }

  res.json({ message: 'Notas actualizadas', item });
});

export const getCollectionStats = asyncHandler(async (req: AuthRequest, res: Response) => {
  const items = await CollectionItem.find({ userId: req.user!.userId });

  const typeDistribution = items.reduce<Record<string, number>>((acc, item) => {
    item.pokemonTypes.forEach((type) => {
      acc[type] = (acc[type] || 0) + 1;
    });
    return acc;
  }, {});

  res.json({
    totalPokemon: items.length,
    typeDistribution,
    recentAdditions: items.slice(0, 5).map((i) => ({
      name: i.pokemonName,
      image: i.pokemonImage,
      addedAt: i.addedAt,
    })),
  });
});
