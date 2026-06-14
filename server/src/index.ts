import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.routes';
import stockRoutes from './routes/stocks.routes';
import { initializeSocketIO } from './sockets/stockSocket';
import { startPriceGenerator, stopPriceGenerator } from './services/priceGenerator';
import { logger } from './utils/logger';

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 5000;
const MONGO_URI = process.env.MONGO_URI ?? 'mongodb://localhost:27017/stockbroker';
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173';

const app = express();

app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/stocks', stockRoutes);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

const httpServer = createServer(app);

const io = new SocketIOServer(httpServer, {
  cors: {
    origin: CLIENT_ORIGIN,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

initializeSocketIO(io);

async function bootstrap(): Promise<void> {
  try {
    logger.info('Connecting to MongoDB...');
    try {
      await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 2000 });
      logger.info(`MongoDB connected: ${MONGO_URI}`);
    } catch (dbErr) {
      logger.warn(`Could not connect to MongoDB at ${MONGO_URI}. Backend will fall back to local JSON file persistence. Error:`, dbErr);
    }

    httpServer.listen(PORT, () => {
      logger.info(`Server is running on http://localhost:${PORT}`);
      logger.info(`Accepting connections from: ${CLIENT_ORIGIN}`);
      startPriceGenerator(io);
    });
  } catch (err) {
    logger.error('Failed to bootstrap server:', err);
    process.exit(1);
  }
}

const shutdown = async (signal: string): Promise<void> => {
  logger.info(`${signal} received — shutting down gracefully`);
  stopPriceGenerator();
  await mongoose.disconnect();
  process.exit(0);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

bootstrap();
