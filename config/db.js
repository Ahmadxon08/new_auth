import mongoose from "mongoose";
import { env } from "./env.js";

/**
 * MongoDB ga ulanish
 */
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

// Ortigcha funksiyalar - server.js da ishlatilmaydi
// export const connectWithRetry = async (retries = 5) => { ... };
// const shutdown = async (signal) => { ... };
// process.on("SIGINT", shutdown);
// process.on("SIGTERM", shutdown);
