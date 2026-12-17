import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/caresync";
const client = new MongoClient(uri);
const db = client.db(process.env.MONGODB_DB || "caresync");

// Per the official MongoDB adapter docs: pass `client` so transactions are
// enabled on replica sets / sharded clusters (MongoDB Atlas). A standalone
// local mongod does not support transactions, so omit it there.
const isReplicaSet =
  uri.startsWith("mongodb+srv://") ||
  uri.includes("replicaSet=") ||
  /^mongodb:\/\/[^/]*,[^/]*/.test(uri);

export const auth = betterAuth({
  database: mongodbAdapter(db, isReplicaSet ? { client } : {}),
  secret: process.env.BETTER_AUTH_SECRET || "development-only-secret-change-before-production",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    requireEmailVerification: false,
  },
  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "patient", input: true },
      phone: { type: "string", required: false, input: true },
      bio: { type: "string", required: false, input: true },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          // Never let anyone self-register as admin — admins are promoted from MongoDB/the seed script.
          const role = (user as { role?: string }).role;
          if (!role || role === "admin") (user as { role?: string }).role = "patient";
          if (!["patient", "operator"].includes((user as { role?: string }).role as string)) {
            (user as { role?: string }).role = "patient";
          }
          return { data: user };
        },
      },
    },
  },
  // Google OAuth intentionally not configured yet (env vars GOOGLE_CLIENT_ID /
  // GOOGLE_CLIENT_SECRET are reserved for enabling it later — see README).
});
