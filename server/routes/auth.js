import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import * as auth from "../controllers/auth.js";
import { requireUser } from "../session.js";

const limitAttempts = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Слишком много запросов. Попробуйте позже." },
});

export const authRouter = Router();

authRouter.post("/register", limitAttempts, auth.register);
authRouter.post("/login", limitAttempts, auth.login);
authRouter.get("/me", requireUser, auth.me);
authRouter.post("/logout", auth.logout);
authRouter.post("/password", requireUser, limitAttempts, auth.changePassword);
authRouter.post("/recovery-code", requireUser, limitAttempts, auth.replaceRecoveryCode);
authRouter.post("/reset-password", limitAttempts, auth.resetPassword);
