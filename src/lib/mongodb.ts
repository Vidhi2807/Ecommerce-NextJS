import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.mongooseCache ?? {
  conn: null,
  promise: null,
};

globalThis.mongooseCache = cached;

export function isDatabaseConfigured(): boolean {
  const uri = process.env.MONGODB_URI?.trim();
  return Boolean(uri && (uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://")));
}

function resolveDbName(uri: string): string | undefined {
  try {
    const normalized = uri.replace(/^mongodb\+srv:\/\//, "https://").replace(/^mongodb:\/\//, "http://");
    const parsed = new URL(normalized);
    const pathname = parsed.pathname.replace(/^\/+/, "");
    return pathname ? undefined : "luxora";
  } catch {
    return "luxora";
  }
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  const uri = process.env.MONGODB_URI?.trim();
  if (!uri || (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://"))) {
    throw new Error(
      "MONGODB_URI is not configured. Please add a valid MongoDB Atlas connection string to .env.local."
    );
  }

  if (!cached.promise) {
    const defaultDbName = resolveDbName(uri);
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        maxPoolSize: 10,
        ...(defaultDbName ? { dbName: defaultDbName } : {}),
      })
      .then((m) => m);
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}
