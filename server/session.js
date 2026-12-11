import jwt from "jsonwebtoken";
import { httpError } from "./errors.js";
import { User } from "./models/user.js";

const cookieName = "progress_lab8_session";
const lifetime = 60 * 60;
const claims = { issuer: "progress-lab8", audience: "progress-api" };
const cookie = {
  httpOnly: true, sameSite: "strict", secure: process.env.COOKIE_SECURE === "true", path: "/api",
};

export function checkJwtSecret() {
  if (Buffer.byteLength(process.env.JWT_SECRET || "") < 32) {
    throw new Error("Укажите в .env JWT_SECRET длиной не менее 32 байт.");
  }
}

export function startSession(res, user) {
  const token = jwt.sign({ version: user.tokenVersion }, process.env.JWT_SECRET, {
    ...claims, algorithm: "HS256", subject: String(user.id), expiresIn: lifetime,
  });
  res.cookie(cookieName, token, { ...cookie, maxAge: lifetime * 1000 });
}

export function endSession(res) {
  res.clearCookie(cookieName, cookie);
}

export async function requireUser(req, res, next) {
  const entry = (req.get("Cookie") || "").split(";").find((part) => part.trimStart().startsWith(`${cookieName}=`));
  if (!entry) throw httpError(401, "Войдите в систему.");
  let payload;
  try {
    payload = jwt.verify(entry.trim().slice(cookieName.length + 1), process.env.JWT_SECRET, {
      ...claims, algorithms: ["HS256"],
    });
  } catch {
    throw httpError(401, "Срок входа истёк. Войдите снова.");
  }
  const id = Number(payload.sub);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw httpError(401, "Войдите в систему.");
  const user = await User.findByPk(id, { attributes: ["id", "email", "role", "tokenVersion"] });
  if (!user || user.tokenVersion !== payload.version) throw httpError(401, "Войдите снова.");
  req.user = user;
  next();
}

export function requireAdmin(req, res, next) {
  if (req.user.role !== "admin") throw httpError(403, "Это действие доступно только администратору.");
  next();
}
