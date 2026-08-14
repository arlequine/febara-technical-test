import express from 'express';
import cors from 'cors';
import { connectDatabase } from './config/db';
import { env, getAiConfigMessage, isAiEnabled } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import authRoutes from './routes/auth.routes';
import pokemonRoutes from './routes/pokemon.routes';
import collectionRoutes from './routes/collection.routes';
import aiRoutes from './routes/ai.routes';

const app = express();

const allowedOrigins = env.CORS_ORIGIN.split(',').map((origin) => origin.trim());

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/pokemon', pokemonRoutes);
app.use('/api/collection', collectionRoutes);
app.use('/api/ai', aiRoutes);

app.use(errorHandler);

async function bootstrap() {
  await connectDatabase();

  app.listen(env.PORT, () => {
    console.log(`🚀 Server running on http://localhost:${env.PORT}`);
    if (isAiEnabled) {
      console.log(`🤖 ${getAiConfigMessage()} | modelo: ${env.GEMINI_MODEL}`);
    } else {
      console.log('🤖 IA desactivada (configura API key del proveedor en .env)');
    }
  });
}

bootstrap();
