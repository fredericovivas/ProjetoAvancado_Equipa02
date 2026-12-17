'use strict';

function lerConfig(env = process.env) {
  const ttl = Number(env.TOKEN_TTL_MIN || 480);
  if (!Number.isInteger(ttl) || ttl <= 0) throw new Error('TOKEN_TTL_MIN tem de ser um inteiro positivo');
  return {
    porta: Number(env.PORT || 3443),
    host: env.HOST || '0.0.0.0',
    dbPath: env.DB_PATH || 'dados/cursos.db',
    logFile: env.LOG_FILE || 'registos/api.log',
    tlsCert: env.TLS_CERT || '',
    tlsKey: env.TLS_KEY || '',
    permitirHttp: env.ALLOW_HTTP === 'true',
    tokenTtlMin: ttl,
    corsOrigin: env.CORS_ORIGIN || '',
    backupDir: env.BACKUP_DIR || 'copias',
  };
}

module.exports = { lerConfig };
