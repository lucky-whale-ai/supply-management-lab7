import { Order, Product } from "../models.js";
import { listRecords, recordExists, requireRecord, requireReference } from "../records.js";
import { normalizeBody, positiveInteger } from "../validation.js";

const include = [{ model: Product, as: "product" }];
const fields = {
  customerName: { label: "Заказчик" },
  customerAddress: { label: "Адрес" },
  customerPhone: { label: "Телефон" },
  contractNumber: { label: "Номер договора" },
  contractDate: { type: "date", label: "Дата договора" },
  productId: { type: "integer", label: "Товар" },
  plannedQuantity: { type: "integer", label: "Плановая поставка" },
};

export async function list(req, res) {
  const orders = await listRecords(Order, "orders", req.query, include);
  res.json(orders);
}

export async function get(req, res) {
  const id = positiveInteger(req.params.id);
  const order = await requireRecord(Order, id, { include });
  res.json(order);
}

export async function exists(req, res) {
  const id = positiveInteger(req.params.id);
  res.json({ exists: await recordExists(Order, id) });
}

export async function create(req, res) {
  const values = normalizeBody(req.body, fields);
  await requireReference(Product, values.productId, "Товар");
  const order = await Order.create(values);
  res.status(201).json(await requireRecord(Order, order.id, { include }));
}

export async function update(req, res) {
  const id = positiveInteger(req.params.id);
  const order = await requireRecord(Order, id, { include });
  const values = normalizeBody(req.body, fields);
  await requireReference(Product, values.productId, "Товар");
  await order.update(values);
  res.json(await requireRecord(Order, id, { include }));
}

export async function remove(req, res) {
  const id = positiveInteger(req.params.id);
  const order = await requireRecord(Order, id, { include });
  await order.destroy();
  res.status(204).end();
}
