import { Router } from "express";
import { sequelize } from "./database.js";
import { httpError } from "./errors.js";
import { endSession, requireAdmin, requireUser } from "./session.js";
import { User, lockAdministratorChanges, publicUser } from "./user.js";
import { positiveInteger } from "./validation.js";
import { roles } from "../shared/account.js";

async function changeUser(req, role) {
  const id = positiveInteger(req.params.id);
  return sequelize.transaction(async (transaction) => {
    await lockAdministratorChanges(transaction);
    const actor = await User.findByPk(req.user.id, { transaction, lock: true });
    if (!actor || actor.tokenVersion !== req.user.tokenVersion) throw httpError(401, "Войдите снова.");
    if (actor.role !== "admin") throw httpError(403, "Это действие доступно только администратору.");
    const target = id === actor.id ? actor : await User.findByPk(id, { transaction, lock: true });
    if (!target) throw httpError(404, "Пользователь не найден.");
    if (target.role === "admin" && role !== "admin" && await User.count({ where: { role: "admin" }, transaction }) === 1) {
      throw httpError(409, "Должен остаться хотя бы один администратор.");
    }
    if (!role) {
      await target.destroy({ transaction });
      return;
    }
    await target.update({ role }, { transaction });
    return publicUser(target);
  });
}

export const users = Router();
users.use(requireUser, requireAdmin);

users.get("/", async (req, res) => {
  const list = await User.findAll({ attributes: ["id", "email", "role"], order: [["id", "ASC"]] });
  res.json({ users: list });
});

users.put("/:id/role", async (req, res) => {
  const role = req.body?.role;
  if (typeof role !== "string" || !Object.hasOwn(roles, role)) throw httpError(400, "Укажите допустимую роль.");
  res.json({ user: await changeUser(req, role) });
});

users.delete("/:id", async (req, res) => {
  await changeUser(req);
  if (Number(req.params.id) === req.user.id) endSession(res);
  res.status(204).end();
});
