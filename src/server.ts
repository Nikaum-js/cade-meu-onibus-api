import Fastify from 'fastify';
import { linesRoutes } from './modules/lines/routes';

const fastify = Fastify({
  logger: {
    level: 'info',
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true
      }
    }
  }
});

// CORS
fastify.register(import('@fastify/cors'), {
  origin: true
});

// Rate limiting
fastify.register(import('@fastify/rate-limit'), {
  max: 60, // 60 requests
  timeWindow: '1 minute'
});

// Health check
fastify.get('/health', async () => {
  const sptransToken = process.env.SPTRANS_TOKEN;
  const hasValidToken = sptransToken && sptransToken.trim() !== '' && sptransToken !== 'sua_chave_aqui';

  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'Cadê Meu Ônibus API',
    sptrans: {
      configured: hasValidToken,
      message: hasValidToken ? 'Token configured' : 'Token not configured - please set SPTRANS_TOKEN environment variable'
    }
  };
});

// Register routes
fastify.register(linesRoutes);

// Root endpoint
fastify.get('/', async () => {
  return {
    message: 'Cadê Meu Ônibus API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /health',
      searchLines: 'GET /api/lines/search?query={term}',
      busPositions: 'GET /api/lines/{lineId}/buses',
      lineDetails: 'GET /api/lines/{lineId}/details'
    }
  };
});

const start = async () => {
  try {
    const port = parseInt(process.env.PORT || '3000', 10);
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`🚌 Cadê Meu Ônibus API running at http://localhost:${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();