import express from "express";
import AuthRoutes from "./routes/auth.routes.js";
import cookieParser from 'cookie-parser'
import passport from 'passport'
import config from '../src/config/config.js'
import cors from 'cors' 
import { Strategy as GoogleStrategy } from 'passport-google-oauth20'
import {GoogleAuthCallback}  from "./controllers/auth.controller.js";
const app = express();

app.use(cookieParser())
app.use(express.json());
app.use(cors({
  origin: config.FRONTEND_URL,
  credentials: true
}));
app.use(passport.initialize());
passport.use(new GoogleStrategy({
  clientID: config.GOOGLE_CLIENT_ID,
  clientSecret: config.GOOGLE_CLIENT_SECRET,
  callbackURL: '/auth/google/callback',
}, (accessToken, refreshToken, profile, done) => {
  // Here, you would typically find or create a user in your database
  // For this example, we'll just return the profile
  return done(null, profile);
}));


app.use("/api/auth", AuthRoutes);
app.get('/api/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

app.get('/auth/google/callback',
  passport.authenticate('google', { session: false }),
  GoogleAuthCallback
);
export default app;
