import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

    if (!mongoUri) {
      throw new Error("MONGODB_URI is missing in environment variables");
    }

    const dbName = process.env.DB_NAME || DB_NAME;
    const connectionInstance = await mongoose.connect(mongoUri, { dbName });

    console.log(`Database connected successfully to ${connectionInstance.connection.host}`);
  } catch (error) {
    console.error("Database connection error:", error);
    process.exit(1);
  }
};

export default connectDB;
