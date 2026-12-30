import mongoose from "mongoose";

const MONGODB_URI =
  process.env.MONGODB_URI?.trim() || process.env.DATABASE_URL?.trim();

interface MongooseCache {
  retryAt: number;
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = global.mongooseCache || {
  retryAt: 0,
  conn: null,
  promise: null,
};

if (!global.mongooseCache) {
  global.mongooseCache = cached;
}

export async function connectToDatabase(): Promise<{
  isConnected: boolean;
  error?: string;
}> {
  if (!MONGODB_URI) return { isConnected: false, error: "Database not configured" };
  if (cached.conn && cached.conn.connection.readyState === 1) {
    return { isConnected: true };
  }

  if (cached.conn) {
    cached.conn = null;
    cached.promise = null;
  }
  // During an outage, let public pages use their bundled content immediately.
  if (Date.now() < cached.retryAt) {
    return { isConnected: false, error: "Database connection failed" };
  }
  if (!cached.promise) {
    const opts: mongoose.ConnectOptions = {
      maxPoolSize: 5,
      maxIdleTimeMS: 60000,
      dbName: "tecra_it",
      bufferCommands: false,
      serverSelectionTimeoutMS: 4000,
      connectTimeoutMS: 5000,
    };

    cached.promise = mongoose
      .connect(MONGODB_URI, opts)
      .catch((err) => {
        cached.retryAt = Date.now() + 5000;
        cached.promise = null;
        throw err;
      });
  }

  try {
    cached.conn = await cached.promise;
    return { isConnected: true };
  } catch {
    return { isConnected: false, error: "Database connection failed" };
  }
}

export function isDatabaseConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
