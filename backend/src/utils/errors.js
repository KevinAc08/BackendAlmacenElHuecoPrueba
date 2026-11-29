export class AppError extends Error {
  constructor(status, code, message, details = null) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function notFound(message = 'Recurso no encontrado') {
  return new AppError(404, 'NOT_FOUND', message);
}

export function badRequest(message, details = null) {
  return new AppError(422, 'VALIDATION_ERROR', message, details);
}

export function conflict(message, details = null) {
  return new AppError(409, 'CONFLICT', message, details);
}
