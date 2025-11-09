import app from './app.js';
import { env } from './config/env.js';
import { testConnection } from './config/database.js';
import { closeRedis, getRedisClient } from './config/redis.js';

const PORT = env.PORT || 3000;

const server = app.listen(PORT, async () => {
  console.log('🚀 Server started successfully!');
  console.log(`📡 Environment: ${env.NODE_ENV}`);
  console.log(`🔗 Server running on: http://localhost:${PORT}`);
  console.log(`📚 API Docs (Swagger): http://localhost:${PORT}/api-docs`);
  console.log(`📚 API Docs (Scalar): http://localhost:${PORT}/docs`);
  console.log(`🏥 Health Check: http://localhost:${PORT}/health`);
  console.log(`📍 API Prefix: ${env.API_PREFIX}`);

  // Test database connection
  await testConnection();

  // Initialize Redis
  getRedisClient();
});

// Graceful shutdown
const gracefulShutdown = async (signal: string) => {
  console.log(`\n${signal} received. Starting graceful shutdown...`);

  server.close(async () => {
    console.log('🔴 HTTP server closed');

    try {
      await closeRedis();
      console.log('🔴 Redis connection closed');

      console.log('✅ Graceful shutdown completed');
      process.exit(0);
    } catch (error) {
      console.error('❌ Error during shutdown:', error);
      process.exit(1);
    }
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    console.error('⚠️ Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle unhandled rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown('Unhandled Rejection');
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('❌ Uncaught Exception:', error);
  gracefulShutdown('Uncaught Exception');
});
