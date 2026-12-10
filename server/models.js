import { Product } from "./models/product.js";
import { Order } from "./models/order.js";
import { Shipment } from "./models/shipment.js";
import { ShipmentItem } from "./models/shipment-item.js";

const reference = (name) => ({ foreignKey: { name, allowNull: false }, onDelete: "RESTRICT", onUpdate: "CASCADE" });
Product.hasMany(Order, { ...reference("productId"), as: "orders" });
Order.belongsTo(Product, { ...reference("productId"), as: "product" });
Order.hasMany(ShipmentItem, { ...reference("orderId"), as: "shipmentItems" });
ShipmentItem.belongsTo(Order, { ...reference("orderId"), as: "order" });
Shipment.hasMany(ShipmentItem, { ...reference("shipmentId"), as: "items" });
ShipmentItem.belongsTo(Shipment, { ...reference("shipmentId"), as: "shipment" });

export { Product, Order, Shipment, ShipmentItem };
