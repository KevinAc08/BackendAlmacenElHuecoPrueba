import { createApp } from './app.js';
import { config } from './config/env.js';
import { pool } from './config/db.js';

const app = await createApp();
const server = app.listen(config.port, () => {
  console.log(`Backend Almacen El Hueco escuchando en puerto ${config.port}`);
});

async function shutdown(signal) {
  console.log(`Recibida señal ${signal}, cerrando servidor`);
  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
