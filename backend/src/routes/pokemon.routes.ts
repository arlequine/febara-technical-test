import { Router } from 'express';
import * as pokemonController from '../controllers/pokemon.controller';

const router = Router();

router.get('/', pokemonController.listPokemon);
router.get('/search', pokemonController.searchPokemon);
router.get('/:idOrName', pokemonController.getPokemon);

export default router;
