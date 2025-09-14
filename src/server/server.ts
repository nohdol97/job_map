import app from './app';
import { env } from './config/environment';
import { connectDatabase } from './config/database';

const PORT = env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect to database
    await connectDatabase();

    // Start server
    const server = app.listen(PORT, () => {
      console.log(`
🚀 Server is running!
📍 Environment: ${env.NODE_ENV}
🔗 API URL: http://localhost:${PORT}/api/${env.API_VERSION}
📊 Health Check: http://localhost:${PORT}/api/${env.API_VERSION}/health
      `);
    });

    // Graceful shutdown
    const gracefulShutdown = async () => {
      console.log('\n🛑 Received shutdown signal, closing server gracefully...');

      server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
      });

      // Force close after 10 seconds
      setTimeout(() => {
        console.error('❌ Could not close connections in time, forcefully shutting down');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', gracefulShutdown);
    process.on('SIGINT', gracefulShutdown);

  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();