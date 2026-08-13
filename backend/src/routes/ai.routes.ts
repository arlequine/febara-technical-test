import { Router } from 'express';
import * as aiController from '../controllers/ai.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/status', aiController.getAiStatus);

router.use(authenticate);

router.get('/insights', aiController.getCollectionInsights);
router.post('/compare', aiController.comparePokemon);
router.post('/identify', aiController.identifyPokemon);
router.post('/identify-and-add', aiController.identifyAndAdd);

export default router;
