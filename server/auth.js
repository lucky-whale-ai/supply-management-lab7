import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { UniqueConstraintError } from "sequelize";
import { sequelize } from "./database.js";
import { createRecoveryCode, hashPassword, matchesPassword, matchesRecoveryCode } from "./credentials.js";
import { httpError } from "./errors.js";
import { endSession, requireUser, startSession } from "./session.js";
import { User, publicUser } from "./user.js";
import { normalizeEmail, normalizeRecoveryCode, passwordHint, validEmail, validPassword } from "../shared/account.js";

const limitAttempts = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 40, standardHeaders: "draft-8", legacyHeaders: false,
  message: { error: "Слишком много запросов. Попробуйте позже." },
});

function emailField(body) {
  const email = normalizeEmail(body?.email);
  if (!validEmail(email)) throw httpError(400, "Укажите корректный адрес электронной почты.");
  return email;
}

function newPasswordField(body) {
  const password = body?.password;
  if (!validPassword(password)) throw httpError(400, passwordHint);
  if (password !== body.confirmPassword) throw httpError(400, "Пароли не совпадают.");
  return password;
}

async function withCurrentPassword(req, update) {
  const password = req.body?.currentPassword;
  if (!validPassword(password)) throw httpError(400, "Укажите текущий пароль.");
  return sequelize.transaction(async (transaction) => {
    const user = await User.findByPk(req.user.id, { transaction, lock: true });
    if (!user || user.tokenVersion !== req.user.tokenVersion) throw httpError(401, "Войдите снова.");
    if (!await matchesPassword(password, user.passwordHash)) throw httpError(400, "Текущий пароль неверен.");
    return update(user, transaction);
  });
}

export const auth = Router();

auth.post("/register", limitAttempts, async (req, res) => {
  const email = emailField(req.body);
  const password = newPasswordField(req.body);
  const recovery = createRecoveryCode();
  try {
    const user = await User.create({
      email, passwordHash: await hashPassword(password), recoveryCodeHash: recovery.hash,
    });
    res.status(201).json({ user: publicUser(user), recoveryCode: recovery.code });
  } catch (error) {
    if (error instanceof UniqueConstraintError) throw httpError(409, "Аккаунт с таким адресом уже существует.");
    throw error;
  }
});

auth.post("/login", limitAttempts, async (req, res) => {
  const email = emailField(req.body);
  const password = req.body?.password;
  if (!validPassword(password)) throw httpError(400, passwordHint);
  const user = await User.findOne({ where: { email } });
  const correct = await matchesPassword(password, user?.passwordHash);
  if (!user || !correct) throw httpError(401, "Неверная почта или пароль.");
  startSession(res, user);
  res.json({ user: publicUser(user) });
});

auth.get("/me", requireUser, (req, res) => res.json({ user: publicUser(req.user) }));

auth.post("/logout", (req, res) => {
  endSession(res);
  res.status(204).end();
});

auth.post("/password", requireUser, limitAttempts, async (req, res) => {
  const password = newPasswordField(req.body);
  await withCurrentPassword(req, async (user, transaction) => {
    if (password === req.body.currentPassword) throw httpError(400, "Введите новый пароль.");
    await user.update({ passwordHash: await hashPassword(password), tokenVersion: user.tokenVersion + 1 }, { transaction });
  });
  endSession(res);
  res.status(204).end();
});

auth.post("/recovery-code", requireUser, limitAttempts, async (req, res) => {
  const recovery = createRecoveryCode();
  await withCurrentPassword(req, (user, transaction) => user.update({ recoveryCodeHash: recovery.hash }, { transaction }));
  res.json({ recoveryCode: recovery.code });
});

auth.post("/reset-password", limitAttempts, async (req, res) => {
  const email = emailField(req.body);
  const password = newPasswordField(req.body);
  const code = normalizeRecoveryCode(req.body?.recoveryCode);
  if (!/^[a-f0-9]{32}$/.test(code)) throw httpError(400, "Введите резервный код из 32 символов.");
  const recovery = createRecoveryCode();
  await sequelize.transaction(async (transaction) => {
    const user = await User.findOne({ where: { email }, transaction, lock: true });
    if (!user || !matchesRecoveryCode(code, user.recoveryCodeHash)) throw httpError(401, "Неверная почта или резервный код.");
    await user.update({
      passwordHash: await hashPassword(password), recoveryCodeHash: recovery.hash, tokenVersion: user.tokenVersion + 1,
    }, { transaction });
  });
  endSession(res);
  res.json({ recoveryCode: recovery.code });
});
