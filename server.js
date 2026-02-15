import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";

let server;

/**
 * Serverni ishga tushurish
 */
async function bootstrap() {
  try {
    // 1️⃣ DB bilan ulanish
    await connectDB();

    // 2️⃣ Serverni ishga tushurish
    server = app.listen(env.port, () => {
      console.log(`🚀 Server running on port ${env.port}`);
    });

    // 3️⃣ Graceful shutdown
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
  } catch (err) {
    console.error("❌ Server startup failed:", err);
    process.exit(1); // Fail fast
  }
}

/**
 * Graceful shutdown funksiyasi
 */
async function shutdown() {
  console.log("🛑 Shutdown signal received");

  try {
    // DB connectionni yoping
    await import("mongoose").then((mongoose) => mongoose.connection.close());
    console.log("MongoDB connection closed");

    // Serverni to‘xtatish
    if (server)
      server.close(() => {
        console.log("Server closed gracefully");
        process.exit(0);
      });

    // 10 sekund kutish, agar server block bo‘lsa
    setTimeout(() => {
      console.warn("Forcing server shutdown...");
      process.exit(1);
    }, 10000);
  } catch (err) {
    console.error("Error during shutdown:", err);
    process.exit(1);
  }
}

bootstrap();
