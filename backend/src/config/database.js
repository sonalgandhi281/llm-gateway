const mongoose = require("mongoose");

let cachedPromise = null;

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (cachedPromise && mongoose.connection.readyState === 2) {
    return cachedPromise;
  }

  try {
    const mongoUri = process.env.MONGODB_URL || process.env.MONGODB_URI;
    if (!mongoUri) {
      throw new Error("MongoDB connection URI is required");
    }

    cachedPromise = mongoose
      .connect(mongoUri, {
        serverSelectionTimeoutMS: 5000
      })
      .then((conn) => {
        console.log("MongoDB connected successfully");
        return conn;
      })
      .catch((error) => {
        cachedPromise = null;
        throw error;
      });

    return await cachedPromise;
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    throw error;
  }
}

module.exports = connectDatabase;
