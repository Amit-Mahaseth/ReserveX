import config from "./src/config/config.js";
import app from "./src/app.js";
import ConnectToRabbitMQ from "./src/broker/rabbitmq.js";
import StartListener from "./src/broker/listener.js";
const PORT = config.PORT;

async function startServer() {
    await ConnectToRabbitMQ();
    await StartListener();
    try {
        app.listen(PORT, () => {
            console.log(`Notification server running on port ${PORT}`);
        });
    } catch (err) {
        console.error("Failed to start server:", err.message);
        process.exit(1);
    }
}

startServer();
