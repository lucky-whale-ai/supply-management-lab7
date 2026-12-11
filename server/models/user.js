import { DataTypes } from "sequelize";
import { sequelize } from "../database.js";

export const User = sequelize.define("User", {
  email: {
    type: DataTypes.STRING(254), allowNull: false, unique: true,
    validate: { isEmail: { msg: "Укажите корректный адрес электронной почты." } },
  },
  passwordHash: { type: DataTypes.STRING(161), allowNull: false },
  recoveryCodeHash: { type: DataTypes.STRING(64), allowNull: false },
  role: { type: DataTypes.ENUM("reader", "admin"), allowNull: false, defaultValue: "reader" },
  tokenVersion: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
}, { tableName: "users" });

export function publicUser({ id, email, role }) {
  return { id, email, role };
}

export async function lockAdministratorChanges(transaction) {
  // Одна транзакция за раз меняет состав администраторов в этой базе.
  await sequelize.query("SELECT pg_advisory_xact_lock(8, 1)", { transaction });
}
