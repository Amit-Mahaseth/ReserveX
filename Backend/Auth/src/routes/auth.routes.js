import express from "express";
import {
    LoginLimiter,
    RegisterLimiter,
    logoutLimiter
} from "../middlewares/auth.ratelimiter.js";

import {
    loginUser,
    logoutUser,
    registerUser,
    GetMe,
    UpdateUserDetails,
    ForgetPassword,
    ResetPassword,
    VerifyOtp
} from "../controllers/auth.controller.js";
import {
    validateLogin,
    validateRegister,
    validateRequest,
} from "../middlewares/validation.middleware.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";


const router = express.Router();

router.post("/register",validateRegister, validateRequest, registerUser);
router.post("/login", validateLogin, validateRequest, loginUser);
router.post("/logout", authenticateToken, logoutUser);
router.get("/me", authenticateToken, GetMe);
router.patch('/update-profile',authenticateToken,UpdateUserDetails)
router.post('/forgot-password',authenticateToken,ForgetPassword)
router.post('/reset-password',authenticateToken,ResetPassword)
router.post('/verify-otp',authenticateToken,VerifyOtp)

export default router;
