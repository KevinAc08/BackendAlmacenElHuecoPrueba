import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from './env.js';

export const backendRoot = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
export const uploadDirectory = path.resolve(backendRoot, config.uploadDir);
