import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';

import { env } from './config/env.js';
import authRoutes from './routes/auth.routes.js';
import searchRoutes from './routes/search.routes.js';
import threadsRoutes from './routes/threads.routes.js';
import messagesRoutes from './routes/messages.routes.js';

const app = express();

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'ThreadLens API',
      version: '1.0.0',
      description: 'API documentation for ThreadLens'
    },
    servers: [
      {
        url: `http://localhost:${env.port}`
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    }
  },
  apis: ['./src/**/*.ts']
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

app.use(cors({ origin: env.frontendUrl, credentials: false }));
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

app.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'ThreadLens API',
    docs: `http://localhost:${env.port}/api-docs`
  });
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api/auth', authRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/threads', threadsRoutes);
app.use('/api/messages', messagesRoutes);

app.use(
  (
    err: unknown,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
);

app.listen(env.port, () => {
  console.log(`ThreadLens API listening on http://localhost:${env.port}`);
});