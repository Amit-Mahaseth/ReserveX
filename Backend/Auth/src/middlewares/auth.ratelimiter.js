import {redisClient} from "../Db/redis.js";
import rateLimit from "express-rate-limit";
import RedisStore from "rate-limit-redis";


const limiter = rateLimit({

    windowMs: 15 * 60 * 1000, 
    limit: 100,
    standardHeaders: true, 
    legacyHeaders: false, 
    store: new RedisStore({
        sendCommand: (...args) => redisClient.sendCommand(args),
    }),

  message:{
    success:false,
    message:"Too many requests from this IP, please try again after 15 minutes"
  }
})

const LoginLimiter = limiter("/login", {
    windowMs: 5 * 60 * 1000, 
    limit:10, 
});
const RegisterLimiter = limiter("/register", {
    windowMs: 10 * 60 * 1000, 
    limit: 10, 
});
const logoutLimiter = limiter("/logout", {
    windowMs: 10 * 60 * 1000,
    limit: 10, 
});

export { LoginLimiter, RegisterLimiter, logoutLimiter    };
export default limiter;