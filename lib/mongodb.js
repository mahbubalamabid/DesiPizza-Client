import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI || process.env.BETTER_AUTH_MONGODB_URI;
const dbName = process.env.MONGODB_DB_NAME || "socialServeDB";

if (!uri) {
  throw new Error("Please define MONGODB_URI in your .env.local file");
}

const globalForMongo = globalThis;

function createMongoClient() {
  if (
    !globalForMongo._mongoClient ||
    globalForMongo._mongoClientUri !== uri
  ) {
    const client = new MongoClient(uri, {
      maxPoolSize: 5,
      minPoolSize: 0,
      serverSelectionTimeoutMS: 20000,
      connectTimeoutMS: 20000,
      socketTimeoutMS: 45000,
    });

    client.on("topologyClosed", () => {
      globalForMongo._mongoClient = null;
      globalForMongo._mongoClientPromise = null;
    });

    globalForMongo._mongoClient = client;
    globalForMongo._mongoClientUri = uri;
    globalForMongo._mongoClientPromise = null;
  }
  return globalForMongo._mongoClient;
}

export async function ensureMongoConnected() {
  const client = createMongoClient();
  if (!globalForMongo._mongoClientPromise) {
    globalForMongo._mongoClientPromise = client.connect().catch((err) => {
      globalForMongo._mongoClient = null;
      globalForMongo._mongoClientPromise = null;
      throw err;
    });
  }
  await globalForMongo._mongoClientPromise;
  return client;
}

export const mongoClient = createMongoClient();
export const db = mongoClient.db(dbName);
