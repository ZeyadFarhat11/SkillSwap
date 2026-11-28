const mysql = require('mysql2/promise');
const env = require('./env');

function resolveSslConfig(url) {
  const params = url.searchParams;
  const sslAccept = (params.get('sslaccept') || '').toLowerCase();
  const sslMode = (params.get('ssl-mode') || params.get('sslmode') || '').toLowerCase();
  const sslParam = (params.get('ssl') || '').toLowerCase();

  if (sslMode === 'disabled' || sslParam === 'false' || sslParam === '0') {
    return undefined;
  }

  if (sslParam.startsWith('{')) {
    try {
      const parsed = JSON.parse(params.get('ssl'));
      if (parsed && typeof parsed === 'object') {
        return { minVersion: 'TLSv1.2', ...parsed };
      }
    } catch {
      // Fall through to standard TLS option resolution
    }
  }

  if (sslAccept === 'accept_invalid_certs') {
    return { minVersion: 'TLSv1.2', rejectUnauthorized: false };
  }

  const requiresTls =
    sslAccept === 'strict' ||
    ['required', 'verify_ca', 'verify_identity'].includes(sslMode) ||
    sslParam === 'true' ||
    sslParam === '1' ||
    url.hostname.endsWith('.tidbcloud.com');

  if (requiresTls) {
    return { minVersion: 'TLSv1.2', rejectUnauthorized: true };
  }

  return undefined;
}

/**
 * Parse DATABASE_URL into mysql2 connection options for express-mysql-session.
 */
function parseDatabaseUrl(databaseUrl) {
  const url = new URL(databaseUrl);
  const config = {
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace(/^\//, ''),
  };

  const ssl = resolveSslConfig(url);
  if (ssl) {
    config.ssl = ssl;
  }

  return config;
}

let pool = null;

function getDbPool() {
  if (!pool) {
    const config = parseDatabaseUrl(env.DATABASE_URL);
    pool = mysql.createPool({
      ...config,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }
  return pool;
}

module.exports = {
  parseDatabaseUrl,
  getDbPool,
};
