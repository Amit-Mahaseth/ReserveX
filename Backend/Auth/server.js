import config from "./src/config/config.js";
import app from "./src/app.js";
import ConnectToDb from "./src/Db/Db.js";
import { connectRedis } from "./src/Db/redis.js";
import { initializeRateLimiters } from "./src/middlewares/auth.ratelimiter.js";
import ConnectToRabbitMQ from "./src/broker/rabbitmq.js";
const PORT = config.PORT;

async function startServer() {
    try {
        await ConnectToDb();
        await ConnectToRabbitMQ();

        // await connectRedis();
        // initializeRateLimiters();
        app.listen(PORT, () => {
            console.log(`Auth server running on port ${PORT}`);
        });
    } catch (err) {
        console.error("Failed to start server:", err.message);
        process.exit(1);
    }
}

startServer();
