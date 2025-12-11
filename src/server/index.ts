import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import path from 'path';
import { PrismaClient } from '@prisma/client';

// Configuration
const app = express();
const PORT = process.env.PORT || 8080;
const prisma = new PrismaClient();

// Middleware
app.use(cors({
  origin: true, // Allow any origin
  credentials: true
}));
app.use(express.json());
app.use(morgan('dev'));

// Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// API Routes
import apiRoutes from './routes';
app.use('/api/v1', apiRoutes);

// Serve Static Files (Production)
// In production, the client build will be in ../client/dist relative to the source,
// but in the Docker container, we need to be careful about paths.
// Assuming Docker copies client/dist to a known location or we serve from relative path.
const clientDistPath = path.resolve(__dirname, '../../client/dist');
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res) => {
      // Don't serve index.html for api routes
      if (req.path.startsWith('/api')) {
          return res.status(404).json({ error: 'Not Found' });
      }
      res.sendFile(path.join(clientDistPath, 'index.html'));
  });
} else {
  // Development: Root request should probably go to Vite
  app.get('/', (req, res) => {
    res.send('API Server is running. Access the frontend at <a href="http://localhost:5173">http://localhost:5173</a>');
  });
}

// Start Server
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  try {
      await prisma.$connect();
      console.log('Database connected successfully');
  } catch (e) {
      console.error('Database connection failed', e);
  }
  
  if (process.env.NODE_ENV !== 'production') {
    console.log(`Backend: http://localhost:${PORT}`);
    console.log(`Frontend (Vite): http://localhost:5173`);
  }
});

// Handle Shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  process.exit(0);
});
