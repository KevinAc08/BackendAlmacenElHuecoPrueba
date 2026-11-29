import { AppError } from '../utils/errors.js';

export function notFoundHandler(_req, _res, next) {
  next(new AppError(404, 'NOT_FOUND', 'Ruta no encontrada'));
}

export function errorHandler(error, _req, res, _next) {
  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({
      ok: false, data: null, meta: null,
      error: { code: 'BAD_REQUEST', message: 'El cuerpo JSON no tiene un formato válido', details: null }
    });
  }
  if (error?.type === 'entity.too.large') {
    return res.status(413).json({
      ok: false, data: null, meta: null,
      error: { code: 'PAYLOAD_TOO_LARGE', message: 'La solicitud supera el tamaño máximo permitido', details: null }
    });
  }
  if (error?.name === 'MulterError') {
    const message = error.code === 'LIMIT_FILE_SIZE'
      ? 'El archivo no puede superar 2 MB'
      : 'El archivo adjunto no es válido';
    return res.status(422).json({
      ok: false, data: null, meta: null,
      error: { code: 'VALIDATION_ERROR', message, details: null }
    });
  }
  if (error?.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      ok: false, data: null, meta: null,
      error: { code: 'CONFLICT', message: 'El registro ya existe', details: null }
    });
  }
  const status = error instanceof AppError ? error.status : 500;
  const body = {
    ok: false,
    data: null,
    meta: null,
    error: {
      code: error instanceof AppError ? error.code : 'INTERNAL_ERROR',
      message: error instanceof AppError ? error.message : 'Error interno del servidor',
      details: error instanceof AppError ? error.details : null
    }
  };
  if (!(error instanceof AppError)) console.error(error);
  return res.status(status).json(body);
}
