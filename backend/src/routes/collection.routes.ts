import { Router } from 'express';
import * as collectionController from '../controllers/collection.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', collectionController.getCollection);
router.get('/stats', collectionController.getCollectionStats);
router.post('/', collectionController.addToCollection);
router.patch('/:pokemonId', collectionController.updateCollectionItem);
router.delete('/:pokemonId', collectionController.removeFromCollection);

export default router;
