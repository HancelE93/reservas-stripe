import cors from 'cors';
import express from 'express';
import { env } from './config/env';
import { errorHandler } from './middlewares/error.middleware';
import authRoutes from './modules/auth/auth.routes';
import bookingsRoutes from './modules/bookings/bookings.routes';
import spacesRoutes from './modules/spaces/spaces.routes';
import { stripeWebhookHandler } from './modules/webhooks/stripe.webhook';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.NODE_ENV === 'development' ? true : env.FRONTEND_URL,
      credentials: true,
    })
  );

  // El webhook de Stripe requiere el body raw sin parsear para verificar la firma criptográfica
  app.post(
    '/api/webhooks/stripe',
    express.raw({ type: 'application/json' }),
    stripeWebhookHandler
  );

  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'reservas-stripe-api' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/spaces', spacesRoutes);
  app.use('/api/bookings', bookingsRoutes);

  app.use(errorHandler);

  return app;
}

const app = createApp();

export default app;
