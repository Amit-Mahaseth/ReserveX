import express from "express";
import AccountRoutes from "./routes/account.routes.js";
import cookieParser from 'cookie-parser'
const app = express();

app.use(cookieParser())
app.use(express.json());
app.use("/api/account", AccountRoutes);

export default app;
