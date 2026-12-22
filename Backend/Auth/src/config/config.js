import dotenv from "dotenv";

dotenv.config();

const _config = {
    PORT: process.env.PORT || 3000,
    MONGO_URI: process.env.MONGO_URI,
    JWT_SECRET: process.env.JWT_SECRET,
    GOOGLE_CLIENT_ID:process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET:process.env.GOOGLE_CLIENT_SECRET,
    FRONTEND_URL:process.env.FRONTEND_URL,
    REDIS_URL:process.env.REDIS_URL,
    RABBITMQ_URI: process.env.RABBITMQ_URI,
    NODE_ENV: process.env.NODE_ENV || "development",

};

const config = Object.freeze(_config);

export default config;
