import { sequelize } from "./database.js";
import { User, lockAdministratorChanges } from "./models/user.js";
import { createRecoveryCode, hashPassword } from "./credentials.js";
import { normalizeEmail, validEmail, validPassword, passwordHint } from "../shared/account.js";

try {
  const email = normalizeEmail(process.env.ADMIN_EMAIL);
  const password = process.env.ADMIN_PASSWORD;
  if (!validEmail(email)) throw new Error("В .env укажите действительный ADMIN_EMAIL.");
  if (!validPassword(password)) throw new Error(`Проверьте ADMIN_PASSWORD. ${passwordHint}`);

  await User.sync();
  const recoveryCode = await sequelize.transaction(async (transaction) => {
    await lockAdministratorChanges(transaction);
    const current = await User.findOne({ where: { email }, transaction });
    if (current?.role === "admin") return null;
    if (current) throw new Error("Этот email уже используется читателем.");
    const recovery = createRecoveryCode();
    await User.create({
      email, passwordHash: await hashPassword(password), recoveryCodeHash: recovery.hash, role: "admin",
    }, { transaction });
    return recovery.code;
  });
  if (recoveryCode) {
    console.log(`Создан администратор ${email}. Сохраните резервный код: ${recoveryCode}`);
  } else {
    console.log("Администратор с этим адресом уже существует.");
  }
} catch (error) {
  console.error(error.name === "Error" ? error.message : `Не удалось создать администратора (${error.name}).`);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
