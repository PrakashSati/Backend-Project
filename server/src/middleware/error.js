import ApiError from '../utils/ApiError.js';
import env from '../config/env.js';

export function notFound(_req, res) {
  res.status(404).json({ success: false, error: 'Route not found', code: 'NOT_FOUND' });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  let status = err.status || 500;
  let message = err.message || 'Something went wrong';
  let code = err.code || 'INTERNAL';

  // Mongoose duplicate key → friendly 409.
  if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `That ${field} is already registered`;
    code = 'DUPLICATE';
  }
  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors || {})[0]?.message || 'Validation failed';
    code = 'VALIDATION';
  }
  // Zod schema validation → friendly 400 (first issue).
  if (err.name === 'ZodError') {
    status = 400;
    const first = (err.issues || err.errors || [])[0];
    message = first
      ? first.message === 'Required'
        ? `${first.path?.join('.') || 'A field'} is required`
        : first.message
      : 'Validation failed';
    code = 'VALIDATION';
  }

  if (status >= 500) console.error('💥', err);

  res.status(status).json({
    success: false,
    error: message,
    code,
    ...(env.isProd ? {} : { stack: status >= 500 ? err.stack : undefined }),
  });
}

export { ApiError };
