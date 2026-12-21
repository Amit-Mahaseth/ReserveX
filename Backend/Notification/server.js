import config from "./src/config/config.js";
import app from "./src/app.js";
import ConnectToRabbitMQ from "./src/broker/rabbitmq.js";
import sendEmail from "../Notification/src/utils/email.js";
// sendEmail(
//   'amitmahaseth2004@gmail.com',
//   'Test Email Subject',
//   'This is a test email sent with Nodemailer using OAuth2.',
//   '<p>This is a test email sent with <b>Nodemailer</b> using OAuth2.</p>'
// );
const PORT = config.PORT;

async function startServer() {
    await ConnectToRabbitMQ();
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
