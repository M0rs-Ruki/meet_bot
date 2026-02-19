import express, { Express, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import zoomRoutes from './routes/zoomRoutes';

const app: Express = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.get('/', (_req: Request, res: Response) => {
  res.json({ 
    message: 'Welcome to MEN Backend API',
    status: 'running',
    backendUrl: `http://localhost:${process.env.PORT || 5000}`,
    apiEndpoint: `http://localhost:${process.env.PORT || 5000}/api`
  });
});

// API Routes
app.use('/api/zoom', zoomRoutes);

// Error handling middleware
interface CustomError extends Error {
  status?: number;
}

app.use((err: CustomError, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);
  const status = err.status || 500;
  res.status(status).json({
    message: err.message || 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

// 404 handler
app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: 'Route not found' });
});

export default app;
