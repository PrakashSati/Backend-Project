import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import env from './config/env.js';
import apiRoutes from './routes/index.js';
import { razorpayWebhook } from './controllers/order.controller.js';
import { notFound, errorHandler } from './middleware/error.js';

const app = express();

app.disable('x-powered-by'); // don't leak the stack (old site exposed PHP version)
app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin: env.clientOrigin,
    credentials: true,
  })
);
app.use(cookieParser());
if (!env.isProd) app.use(morgan('dev'));

// Razorpay webhook needs the RAW body for signature verification — mount it
// BEFORE the JSON parser, capturing the raw buffer.
app.post(
  '/api/v1/orders/webhook',
  express.raw({ type: 'application/json' }),
  (req, _res, next) => {
    req.rawBody = req.body?.toString('utf8');
    try {
      req.body = req.rawBody ? JSON.parse(req.rawBody) : {};
    } catch {
      req.body = {};
    }
    next();
  },
  razorpayWebhook
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api/v1', apiRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
