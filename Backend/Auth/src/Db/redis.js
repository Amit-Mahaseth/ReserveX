import { createClient } from "redis";
import config from "../config/config.js";
const redisClient = createClient({
    url: config.REDIS_URL
});

redisClient.on("error", (err) => {
    console.error("Redis Error:", err);
});

export const connectRedis = async () => {
    if (!redisClient.isOpen) {
        await redisClient.connect();
    }

    console.log("Connected to Redis");
};

export default redisClient;