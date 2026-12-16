import express from "express";
import { CreateTransaction } from "../controllers/Transaction.controller.js";
import {
    validateRequest,
    validateTransaction,
} from "../middlewares/validation.middleware.js";

const router = express.Router();

router.post("/", validateTransaction, validateRequest, CreateTransaction);

export default router;
