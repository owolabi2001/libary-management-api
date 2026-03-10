import { Express } from 'express';
import bookRoutes from './book.routes';
import borrowRoutes from './borrow.routes';
import userRoutes from './user.routes';

export const registerRoutes = (app: Express): void => {
  app.use('/api/books', bookRoutes);
  app.use('/api/borrows', borrowRoutes);
  app.use('/api/users', userRoutes);
};
