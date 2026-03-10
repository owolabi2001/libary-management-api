import express, { Express } from 'express';
import { registerRoutes } from './routes';
import { errorHandler, notFoundHandler } from './middlewares/error.handler';

export const createApp = (): Express => {
  const app = express();

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  registerRoutes(app);

  // 404 and error handlers must be registered last
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
