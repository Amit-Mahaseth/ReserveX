import express from "express";
import AuthRoutes from "./routes/Transaction.routes.js";
import cookieParser from 'cookie-parser'
const app = express();

app.use(cookieParser())
app.use(express.json());

app.use("/api/transaction", AuthRoutes);

export default app;
