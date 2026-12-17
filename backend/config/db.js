const dns = require('dns');
const mongoose = require('mongoose');

const TARGET_DB_NAME = 'khan_bike_modification';
const DEFAULT_LOCAL_DNS_FALLBACK = ['8.8.8.8', '8.8.4.4'];

let cachedConnectionPromise = null;

/**
 * Detect whether a Mongoose/MongoDB error was caused by local DNS SRV resolution failure.
 */
const isSrvDnsError = (error) => {
  if (!error) return false;
  const code = String(error.code || '').toUpperCase();
  const msg = String(error.message || '').toLowerCase();
  return (
    msg.includes('querysrv') ||
    msg.includes('querytxt') ||
    code === 'ECONNREFUSED' ||
    code === 'EREFUSED' ||
    code === 'ETIMEOUT'
  );
};

/**
 * Resolve fallback DNS servers strictly for local development (or explicit opt-in via MONGODB_DNS_SERVERS).
 * Avoids mutating DNS globally at module import or in production environments.
 */
const getFallbackDnsServers = () => {
  const configured = (process.env.MONGODB_DNS_SERVERS || '').trim();
  if (configured) {
    return configured
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  const env = (process.env.NODE_ENV || 'development').toLowerCase();
  return env !== 'production' ? DEFAULT_LOCAL_DNS_FALLBACK : [];
};

const connectWithOptions = async (uri) => {
  return mongoose.connect(uri, {
    dbName: TARGET_DB_NAME,
    autoIndex: true,
    serverSelectionTimeoutMS: 10000
  });
};

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (cachedConnectionPromise) {
    return cachedConnectionPromise;
  }

  const uri = (
    process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    'mongodb://127.0.0.1:27017/khan_bike_modification'
  ).trim();

  cachedConnectionPromise = (async () => {
    try {
      let conn;

      try {
        conn = await connectWithOptions(uri);
      } catch (initialError) {
        const fallbackServers = getFallbackDnsServers();
        const canRetryWithFallbackDns =
          uri.startsWith('mongodb+srv://') &&
          isSrvDnsError(initialError) &&
          fallbackServers.length > 0;

        if (!canRetryWithFallbackDns) {
          throw initialError;
        }

        console.warn(
          `[MongoDB DNS Workaround] Default SRV lookup failed (${initialError.code || 'DNS error'}). ` +
            `Retrying MongoDB connection using local dev DNS servers: ${fallbackServers.join(', ')}`
        );

        const originalServers = dns.getServers();
        dns.setServers(fallbackServers);
        try {
          conn = await connectWithOptions(uri);
        } finally {
          // Restore process DNS servers after Atlas SRV bootstrap succeeds
          dns.setServers(originalServers);
        }
      }

      const activeDbName = conn.connection.name;
      console.log(`[MongoDB Connected] Host: ${conn.connection.host}`);
      console.log(`[MongoDB Target Database]: ${activeDbName}`);

      if (activeDbName !== TARGET_DB_NAME) {
        console.warn(`[WARNING] Active DB is '${activeDbName}', expected '${TARGET_DB_NAME}'!`);
      } else {
        console.log(`[MongoDB Verification] Successfully confirmed active database: '${TARGET_DB_NAME}'`);
      }

      return conn;
    } catch (error) {
      cachedConnectionPromise = null;
      console.error(`[MongoDB Connection Error]: ${error.message}`);
      if (!process.env.VERCEL && require.main === module) {
        process.exit(1);
      }
      throw error;
    }
  })();

  return cachedConnectionPromise;
};

module.exports = connectDB;
