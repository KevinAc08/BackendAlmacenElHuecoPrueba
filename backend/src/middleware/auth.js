import jwt from 'jsonwebtoken';
import { config } from '../config/env.js';
import { AppError } from '../utils/errors.js';

export function roleName(user) {
  const role = user?.role || user?.rol;
  if (typeof role === 'string') return role.toLocaleLowerCase();
  return String(role?.nombre_rol || role?.nombre || '').toLocaleLowerCase();
}

export function permissionNames(user) {
  const values = user?.permissions || user?.permisos || [];
  if (!Array.isArray(values)) return [];
  return values.map((value) => typeof value === 'string' ? value : value?.nombre).filter(Boolean);
}

export function authenticate(req, _res, next) {
  const authorization = req.get('authorization') || '';
  const [scheme, token] = authorization.trim().split(/\s+/);
  if (scheme?.toLocaleLowerCase() !== 'bearer' || !token) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Token requerido o inválido'));
  }
  try {
    req.user = jwt.verify(token, config.jwtSecret, { maxAge: config.jwtExpiresIn });
    if (!req.user.id_usuario && !req.user.id) {
      return next(new AppError(401, 'UNAUTHORIZED', 'El token no contiene el identificador del usuario'));
    }
    return next();
  } catch {
    return next(new AppError(401, 'UNAUTHORIZED', 'Token requerido o inválido'));
  }
}

export function authorize(permission) {
  return (req, _res, next) => {
    const permissions = permissionNames(req.user);
    const isAdmin = ['administrador', 'admin'].includes(roleName(req.user));
    if (isAdmin || permissions.includes('*') || permissions.includes(permission)) {
      return next();
    }
    return next(new AppError(403, 'FORBIDDEN', 'Acceso denegado'));
  };
}

export function publicOrAuthenticated(req, res, next) {
  if (!req.get('authorization')) return next();
  return authenticate(req, res, next);
}
