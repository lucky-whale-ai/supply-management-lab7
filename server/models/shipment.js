import { sequelize } from "../database.js";
import { textField, dateField } from "./fields.js";

export const Shipment = sequelize.define("Shipment", {
  number: { ...textField("Номер отгрузки", 40), unique: true },
  shippedAt: dateField("Дата отгрузки"),
  notes: textField("Примечание", 1000, true),
}, { tableName: "shipments", indexes: [{ fields: ["shippedAt"] }] });
