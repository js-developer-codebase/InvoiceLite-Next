import mongoose from "mongoose";

const globalAny = globalThis as unknown as {
  mongoosePromise?: Promise<typeof mongoose> | null;
};

export async function connectDB(): Promise<typeof mongoose> {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) throw new Error("Missing MONGODB_URI");

  // Keep a single connection in dev to avoid exhausting Mongo connections.
  if (!globalAny.mongoosePromise) {
    globalAny.mongoosePromise = mongoose.connect(mongoUri).then(() => mongoose);
  }

  return globalAny.mongoosePromise;
}

