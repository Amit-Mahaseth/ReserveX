import dotenv from "dotenv";

dotenv.config();

const _config = {
    EMAIL_USER: process.env.EMAIL_USER,
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    GOOGLE_REFRESH_TOKEN: process.env.GOOGLE_REFRESH_TOKEN,
    PORT: process.env.PORT,
    RABBITMQ_URI: process.env.RABBITMQ_URI

};

const config = Object.freeze(_config);

export default config;
