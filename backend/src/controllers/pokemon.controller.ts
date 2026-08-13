import { Request, Response } from 'express';
import { z } from 'zod';
import * as pokeApiService from '../services/pokeapi.service';
import { asyncHandler } from '../utils/asyncHandler';

const listQuerySchema = z.object({
  offset: z.coerce.number().min(0).default(0),
  limit: z.coerce.number().min(1).max(50).default(20),
});

const searchQuerySchema = z.object({
  q: z.string().min(1, 'Query de búsqueda requerido'),
});

export const listPokemon = asyncHandler(async (req: Request, res: Response) => {
  const { offset, limit } = listQuerySchema.parse(req.query);
  const result = await pokeApiService.listPokemon(offset, limit);
  res.json(result);
});

export const searchPokemon = asyncHandler(async (req: Request, res: Response) => {
  const { q } = searchQuerySchema.parse(req.query);
  const results = await pokeApiService.searchPokemon(q);
  res.json({ results });
});

export const getPokemon = asyncHandler(async (req: Request, res: Response) => {
  const idOrName = String(req.params.idOrName);
  const isNumeric = /^\d+$/.test(idOrName);
  const pokemon = isNumeric
    ? await pokeApiService.getPokemonById(Number(idOrName))
    : await pokeApiService.getPokemonByName(idOrName);
  res.json(pokemon);
});
