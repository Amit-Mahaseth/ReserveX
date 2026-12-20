import redisClient from "../Db/redis.js";
import { rateLimit } from "express-rate-limit";
import RedisStore from "rate-limit-redis";

const createLimiter = ({ windowMs, limit }) => {
    return rateLimit({
        windowMs,
        limit,
        standardHeaders: "draft-8",
        legacyHeaders: false,

        store: new RedisStore({
            sendCommand: (...args) => redisClient.sendCommand(args),
        }),

        message: {
            success: false,
            message: "Too many requests. Please try again later."
        }
    });
};

const createDeferredLimiter = () => {
    let limiter;

    return {
        handler: (req, res, next) => {
            if (!limiter) {
                return next(new Error("Rate limiters have not been initialized"));
            }

            return limiter(req, res, next);
        },
        initialize: (options) => {
            limiter = createLimiter(options);
        }
    };
};

const loginLimiter = createDeferredLimiter();
const registerLimiter = createDeferredLimiter();
const logoutLimiterInstance = createDeferredLimiter();

export const initializeRateLimiters = () => {
    loginLimiter.initialize({
        windowMs: 5 * 60 * 1000,
        limit: 10
    });

    registerLimiter.initialize({
        windowMs: 10 * 60 * 1000,
        limit: 10
    });

    logoutLimiterInstance.initialize({
        windowMs: 10 * 60 * 1000,
        limit: 10
    });
};

export const LoginLimiter = loginLimiter.handler;
export const RegisterLimiter = registerLimiter.handler;
export const logoutLimiter = logoutLimiterInstance.handler;