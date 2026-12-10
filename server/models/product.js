import { DataTypes } from "sequelize";
import { sequelize } from "../database.js";
import { textField } from "./fields.js";

export const Product = sequelize.define("Product", {
  name: textField("Название товара", 120),
  price: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
    validate: {
      notNull: { msg: "Укажите цену товара." },
      isDecimal: { msg: "Цена должна быть числом." },
      min: { args: [0.01], msg: "Цена должна быть больше нуля." },
      moneyFormat(value) {
        if (!/^(?:0|[1-9]\d{0,9})(?:\.\d{1,2})?$/.test(String(value))) {
          throw new Error("Цена: до 10 цифр перед точкой и до 2 после неё.");
        }
      },
    },
  },
  photo: {
    ...textField("Фотография", 500),
    validate: {
      notNull: { msg: "Укажите фотографию товара." },
      notEmpty: { msg: "Укажите фотографию товара." },
      len: { args: [1, 500], msg: "Ссылка на фотографию слишком длинная." },
      imageAddress(value) {
        const local = /^\/images\/[A-Za-z0-9._-]+\.(?:svg|png|jpe?g|webp)$/i.test(value);
        let remote = false;
        try { remote = new URL(value).protocol === "https:"; } catch { /* Локальный путь проверяется отдельно. */ }
        if (!local && !remote) throw new Error("Фотография: путь /images/имя.svg или ссылка HTTPS.");
      },
    },
  },
  description: textField("Описание", 1000, true),
}, { tableName: "products" });
