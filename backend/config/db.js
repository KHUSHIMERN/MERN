require("dotenv").config();
const dns = require("dns");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

// Configure DNS for MongoDB Atlas SRV record lookup & IPv4 preference
if (typeof dns.setDefaultResultOrder === "function") {
  dns.setDefaultResultOrder("ipv4first");
}
try {
  dns.setServers(["8.8.8.8", "1.1.1.1", "8.8.4.4"]);
} catch (e) {
  // Ignore if unable to override DNS servers in specific environments
}

let mongoMemoryServer = null;
let isConnectedToMongoDB = false;

const connectDB = async () => {
  if (mongoose.connection && mongoose.connection.readyState === 1) {
    isConnectedToMongoDB = true;
    return mongoose.connection;
  }

  // Allow local networks to provide a reachable resolver for MongoDB Atlas.
  // Public DNS remains the default when no override is configured.
  try {
    const dnsServers = (process.env.DNS_SERVERS || "8.8.8.8,8.8.4.4")
      .split(",")
      .map((server) => server.trim())
      .filter(Boolean);
    dns.setServers(dnsServers);
  } catch (err) {
    console.warn("Warning: Could not set custom DNS servers:", err.message);
  }

  // Support both MONGO_URI (DEV-KHUSHI) and MONGODB_URI (QA) env variable names
  const mongoUri =
    process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    "mongodb://127.0.0.1:27017/eventpulse";

  if (!process.env.MONGO_URI && !process.env.MONGODB_URI) {
    console.warn(
      "Warning: Neither MONGO_URI nor MONGODB_URI is defined. Falling back to local/in-memory MongoDB."
    );
  }

  const connectionTimeoutMs = parseInt(process.env.MONGO_TIMEOUT_MS, 10) || 5000;

  try {
    // Ensure DNS servers are set before initiating SRV lookup for mongodb+srv URIs
    if (mongoUri.includes("+srv")) {
      try {
        dns.setServers(["8.8.8.8", "1.1.1.1", "8.8.4.4"]);
      } catch (dnsErr) {
        // Fallback silently if setServers is restricted
      }
    }

    // Attempt connecting to configured MongoDB (e.g., local MongoDB service or Atlas)
    mongoose.set("strictQuery", false);
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: connectionTimeoutMs,
    });
    isConnectedToMongoDB = true;
    console.log(
      `✅ MongoDB Connected to: ${conn.connection.host || mongoUri}`
    );
    return conn;
  } catch (err) {
    // Security & Data Integrity Rule: In production, never silently fall back to temporary in-memory storage
    if (process.env.NODE_ENV === "production") {
      isConnectedToMongoDB = false;
      console.error(
        `❌ Fatal Database Connection Error: Failed to connect to MongoDB Atlas (${err.message}). In-memory temporary database fallback is strictly disabled in production.`
      );
      throw new Error(
        `Production database connection failed: ${err.message}. Temporary storage disallowed.`
      );
    }

    console.warn(
      `⚠️ Primary MongoDB connection failed (${err.message}) after ${connectionTimeoutMs}ms timeout.`
    );

    // Only attempt in-memory MongoMemoryServer in development/testing if explicitly enabled
    const allowMemoryFallback =
      process.env.ENABLE_MEMORY_DB === "true" ||
      process.env.NODE_ENV === "test";

    if (allowMemoryFallback) {
      console.log(
        "ℹ️ Explicit in-memory database fallback enabled. Initializing MongoMemoryServer..."
      );
      try {
        // Enforce strict 4-second timeout to prevent indefinite hangs if binary is not cached/downloadable
        const memoryServerPromise = MongoMemoryServer.create();
        const timeoutPromise = new Promise((_, reject) =>
          setTimeout(
            () =>
              reject(
                new Error(
                  "MongoMemoryServer binary initialization timed out (offline/restricted environment)."
                )
              ),
            4000
          )
        );

        mongoMemoryServer = await Promise.race([
          memoryServerPromise,
          timeoutPromise,
        ]);
        const memoryUri = mongoMemoryServer.getUri();
        const conn = await mongoose.connect(memoryUri);
        isConnectedToMongoDB = true;
        console.log(`✅ In-Memory MongoDB Server running at: ${memoryUri}`);
        return conn;
      } catch (memErr) {
        isConnectedToMongoDB = false;
        console.warn("⚠️ In-memory database fallback failed:", memErr.message);
      }
    } else {
      console.warn(
        "ℹ️ In-memory database fallback is disabled (set ENABLE_MEMORY_DB=true in development to enable). Server will operate using application-level mock/in-memory fallback data."
      );
    }

    isConnectedToMongoDB = false;
    return null;
  }
};

Object.defineProperty(connectDB, "isConnectedToMongoDB", {
  get: () => isConnectedToMongoDB,
  set: (val) => {
    isConnectedToMongoDB = Boolean(val);
  },
  configurable: true,
  enumerable: true,
});

module.exports = connectDB;
module.exports.connectDB = connectDB;
module.exports.isConnectedToMongoDB = isConnectedToMongoDB;
