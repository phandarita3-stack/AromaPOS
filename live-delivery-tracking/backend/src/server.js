import http from 'node:http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { pool } from './config/db.js';
import { initSocketServer } from './services/socketService.js';
import authRoutes from './routes/authRoutes.js';
import driverRoutes from './routes/driverRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const app = express();
const httpServer = http.createServer(app);

app.use(helmet());
app.use(
  cors({
    origin: env.corsOrigins,
    credentials: true
  })
);
app.use(express.json({ limit: '1mb' }));

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    return res.json({ status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
  } catch (err) {
    return res.status(500).json({ status: 'error', database: 'disconnected', message: err.message });
  }
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/driver', driverRoutes);
app.use('/api', orderRoutes);
app.use('/api/admin', adminRoutes);

// 404 fallback
app.use((_req, res) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

// Initialize Socket.IO with per-order rooms and JWT-authenticated admin/driver rooms
initSocketServer(httpServer);

httpServer.listen(env.port, () => {
  console.log(`[Server] Live Delivery Tracking API & Socket.IO listening on port ${env.port}`);
});
