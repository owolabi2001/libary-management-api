import { createApp } from './app';
import { connectDatabase } from './config/database';
import { config } from './config/env';

const start = async (): Promise<void> => {
  await connectDatabase();

  const app = createApp();

  app.listen(config.port, () => {
    console.log(`🚀 Library API running on http://localhost:${config.port}`);
    console.log(`📖 Environment: ${config.nodeEnv}`);
  });
};

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
