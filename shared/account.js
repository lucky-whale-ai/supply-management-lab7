export const roles = { reader: "Читатель", admin: "Администратор" };

export function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function validEmail(value) {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function validPassword(value) {
  return typeof value === "string" && value.length >= 10 && value.length <= 128 && value.isWellFormed();
}

export const passwordHint = "Пароль должен содержать от 10 до 128 символов.";

export function normalizeRecoveryCode(value) {
  return typeof value === "string" ? value.replace(/[\s-]/g, "").toLowerCase() : "";
}
