import mongoose from "mongoose";
import { env } from "./env.js";

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) return;

  mongoose.set("strictQuery", true);

  await mongoose.connect(env.mongo.url, {
    maxPoolSize: env.mongo.poolSize,
    serverSelectionTimeoutMS: env.mongo.serverSelectionTimeoutMS,
    socketTimeoutMS: env.mongo.socketTimeoutMS,
  });

  console.log("Connected to MongoDB ✅");
};

export const connectWithRetry = async (retries = 5) => {
  try {
    await connectDB();
  } catch (error) {
    console.error("MongoDB connection error:", error.message);

    if (retries === 0) {
      console.error("MongoDB connection failed permanently");
      process.exit(1);
    }

    console.log(`Retrying MongoDB connection (${retries})...`);
    setTimeout(() => connectWithRetry(retries - 1), 5000);
  }
};

const shutdown = async (signal) => {
  console.log(`${signal} received`);
  await mongoose.connection.close();
  console.log("MongoDB connection closed");
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
