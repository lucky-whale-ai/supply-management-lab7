import { sequelize } from "../database.js";
import { textField, integerField, dateField } from "./fields.js";

export const Order = sequelize.define("Order", {
  customerName: textField("Заказчик", 150),
  customerAddress: textField("Адрес заказчика", 250),
  customerPhone: {
    ...textField("Телефон", 25),
    validate: {
      notNull: { msg: "Укажите телефон заказчика." },
      len: { args: [7, 25], msg: "Телефон должен содержать от 7 до 25 символов." },
      phoneNumber(value) {
        if (!/^\+?[\d ()-]+$/.test(value) || value.replace(/\D/g, "").length < 7) {
          throw new Error("В телефоне нужны минимум 7 цифр; допустимы +, пробелы, скобки и дефисы.");
        }
      },
    },
  },
  contractNumber: textField("Номер договора", 40),
  contractDate: dateField("Дата договора"),
  productId: integerField("Товар"),
  plannedQuantity: integerField("Плановая поставка"),
}, { tableName: "orders", indexes: [{ fields: ["productId"] }, { fields: ["contractDate"] }] });
