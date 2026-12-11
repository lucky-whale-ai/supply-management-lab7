import { sequelize } from "../database.js";
import { integerField } from "./fields.js";

export const ShipmentItem = sequelize.define("ShipmentItem", {
  shipmentId: integerField("Отгрузка"),
  orderId: integerField("Заказ"),
  quantity: integerField("Отгруженное количество"),
}, {
  tableName: "shipment_items",
  indexes: [{ unique: true, fields: ["shipmentId", "orderId"] }, { fields: ["orderId"] }],
});
