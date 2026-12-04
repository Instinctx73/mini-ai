import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import { config } from './config';
import { assistantRouter } from './routes/assistantRoutes';
import { errorHandler } from './middleware/errorHandler';

const app = express();
app.use(cors({ origin: config.clientOrigin }));
app.use(express.json({ limit: '16kb' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' }));
app.use('/api/assistant', assistantRouter);
app.use((_req, res) => res.status(404).json({ error: 'Endpoint not found.' }));
app.use(errorHandler);

if (config.mongoUri) mongoose.connect(config.mongoUri).then(() => console.log('Connected to MongoDB')).catch((error) => console.error('MongoDB connection failed; history is unavailable:', error));
else console.warn('MONGODB_URI is empty; conversation history is unavailable.');

app.listen(config.port, () => console.log(`API listening on http://localhost:${config.port}`));
