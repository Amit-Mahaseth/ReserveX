import dotenv from "dotenv";

dotenv.config();

const _config = {
    PORT: process.env.PORT || 3000,
    MONGO_URI: process.env.MONGO_URI,
    JWT_SECRET: process.env.JWT_SECRET,
    NODE_ENV: process.env.NODE_ENV || "development",
};

const config = Object.freeze(_config);

export default config;
