import "dotenv/config";

/**
 * Majburiy environment variable
 * @param {string} name - Variable nomi
 * @returns {string} - Variable qiymati
 */
const required = (name) => {
  if (!process.env[name]) {
    throw new Error(`Environment variable ${name} is required`);
  }

  return process.env[name];
};

// Environment konfiguratsiyasi
export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 3000,
  mongo: {
    url: required("MONGO_URI"),
    poolSize: Number(process.env.MONGO_POOL_SIZE) || 5,
    serverSelectionTimeoutMS:
      Number(process.env.MONGO_SERVER_SELECTION_TIMEOUT_MS) || 5000,
    socketTimeoutMS: Number(process.env.MONGO_SOCKET_TIMEOUT_MS) || 45000,
  },
};
