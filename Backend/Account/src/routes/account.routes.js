import express from "express";
import AccountController from "../controllers/account.controller.js";
import {accountMiddleware} from "../middlewares/account.middleware.js";
import {
    validateAccountRequest,
    validateRequest,
} from "../middlewares/validation.middleware.js";
import { AccountLimiter } from "../middlewares/account.ratelimiter.js";
const router = express.Router();

router.post(
    '/create-account',
    AccountLimiter,
    validateAccountRequest,
    validateRequest,
    accountMiddleware,
    AccountController.createAccount
);

export default router;
