import express from "express";
import { LoginLimiter, RegisterLimiter, logoutLimiter } from "../middlewares/auth.ratelimiter.js";  
import {
    loginUser,
    logoutUser,
    registerUser,
    GetMe
} from "../controllers/auth.controller.js";
import {
    validateLogin,
    validateRegister,
    validateRequest,
} from "../middlewares/validation.middleware.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";
const router = express.Router();

router.post("/register", RegisterLimiter, validateRegister, validateRequest, registerUser);
router.post("/login", LoginLimiter, validateLogin, validateRequest, loginUser);
router.post("/logout", logoutLimiter, authenticateToken, logoutUser);
router.get("/me", authenticateToken, GetMe);
export default router;
