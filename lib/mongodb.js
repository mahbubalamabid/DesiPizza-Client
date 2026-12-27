import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI || process.env.BETTER_AUTH_MONGODB_URI;
const dbName = process.env.MONGODB_DB_NAME || "socialServeDB";

if (!uri) {
  throw new Error("Please define MONGODB_URI in your .env.local file");
}

const globalForMongo = globalThis;

if (!globalForMongo._mongoClient || globalForMongo._mongoClientUri !== uri) {
  const client = new MongoClient(uri, {
    maxPoolSize: 10,
    minPoolSize: 1,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
  });

  client.on("topologyClosed", () => {
    globalForMongo._mongoClientPromise = null;
  });

  globalForMongo._mongoClient = client;
  globalForMongo._mongoClientUri = uri;
  globalForMongo._mongoClientPromise = null;
}

export const mongoClient = globalForMongo._mongoClient;
export const db = mongoClient.db(dbName);
