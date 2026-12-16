import config from "./src/config/config.js";
import app from "./src/app.js";
import ConnectToDb from "./src/Db/Db.js";

const PORT = config.PORT;

async function startServer() {
    try {
        await ConnectToDb();
        app.listen(PORT, () => {
            console.log(`Account server running on port ${PORT}`);
        });
    } catch (err) {
        console.error("Failed to start server:", err.message);
        process.exit(1);
    }
}

startServer();
