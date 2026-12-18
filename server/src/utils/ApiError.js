export class ApiError extends Error {
  constructor(status, message, code = 'ERROR') {
    super(message);
    this.status = status;
    this.code = code;
  }
  static badRequest(msg, code = 'BAD_REQUEST') { return new ApiError(400, msg, code); }
  static unauthorized(msg = 'Not authenticated', code = 'UNAUTHENTICATED') { return new ApiError(401, msg, code); }
  static forbidden(msg = 'Not allowed', code = 'FORBIDDEN') { return new ApiError(403, msg, code); }
  static notFound(msg = 'Not found', code = 'NOT_FOUND') { return new ApiError(404, msg, code); }
  static conflict(msg, code = 'CONFLICT') { return new ApiError(409, msg, code); }
  static tooMany(msg = 'Too many requests', code = 'RATE_LIMITED') { return new ApiError(429, msg, code); }
}

export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export default ApiError;
