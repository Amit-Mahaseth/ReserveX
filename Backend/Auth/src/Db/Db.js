import mongoose from "mongoose";
import config from "../config/config.js";

async function ConnectToDb() {
    try {
        const uri = config.MONGO_URI;
        if (!uri) {
            throw new Error("MONGO_URI is not defined in environment variables");
        }
        await mongoose.connect(uri);
        console.log("Connected to MongoDB");
    } catch (err) {
        console.error("Database connection error:", err.message);
        throw err;
    }
}

export default ConnectToDb;

