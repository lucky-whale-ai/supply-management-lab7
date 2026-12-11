import { sequelize } from "../database.js";
import { httpError } from "../errors.js";
import { Order, Product, Shipment, ShipmentItem } from "../models.js";
import { listRecords, recordExists, requireRecord, requireReference } from "../records.js";
import { normalizeBody, positionFields, positiveInteger } from "../validation.js";

const fields = {
  shipmentId: { type: "integer", label: "Отгрузка" },
  ...positionFields,
};

const include = [
  { model: Shipment, as: "shipment" },
  { model: Order, as: "order", include: [{ model: Product, as: "product" }] },
];

async function checkLinks({ shipmentId, orderId }, transaction) {
  await requireReference(Shipment, shipmentId, "Отгрузка", transaction);
  await requireReference(Order, orderId, "Заказ", transaction);
}

async function lockPosition(id, targetId, transaction) {
  const original = await requireRecord(ShipmentItem, id, { transaction });
  const shipmentId = original.shipmentId;
  const shipmentIds = [...new Set([shipmentId, targetId ?? shipmentId])];

  await Shipment.findAll({
    where: { id: shipmentIds },
    order: [["id", "ASC"]],
    transaction,
    lock: true,
  });

  const item = await requireRecord(ShipmentItem, id, { transaction });
  if (item.shipmentId !== shipmentId) {
    throw httpError(409, "Позицию уже перенесли. Обновите данные и повторите действие.");
  }
  return item;
}

async function requireAnotherPosition(shipmentId, transaction) {
  const count = await ShipmentItem.count({ where: { shipmentId }, transaction });
  if (count === 1) throw httpError(409, "В отгрузке должна остаться хотя бы одна позиция.");
}

export async function list(req, res) {
  res.json(await listRecords(ShipmentItem, "shipment-items", req.query, include));
}

export async function get(req, res) {
  const id = positiveInteger(req.params.id);
  res.json(await requireRecord(ShipmentItem, id, { include }));
}

export async function exists(req, res) {
  const id = positiveInteger(req.params.id);
  res.json({ exists: await recordExists(ShipmentItem, id) });
}

export async function create(req, res) {
  const values = normalizeBody(req.body, fields);
  await checkLinks(values);
  const item = await ShipmentItem.create(values);
  res.status(201).json(await requireRecord(ShipmentItem, item.id, { include }));
}

export async function update(req, res) {
  const id = positiveInteger(req.params.id);
  const values = normalizeBody(req.body, fields);
  const result = await sequelize.transaction(async (transaction) => {
    const item = await lockPosition(id, values.shipmentId, transaction);
    const targetId = values.shipmentId ?? item.shipmentId;
    if (targetId !== item.shipmentId) await requireAnotherPosition(item.shipmentId, transaction);
    await checkLinks(values, transaction);
    await item.update(values, { transaction });
    return requireRecord(ShipmentItem, id, { include, transaction });
  });
  res.json(result);
}

export async function remove(req, res) {
  const id = positiveInteger(req.params.id);
  await sequelize.transaction(async (transaction) => {
    const item = await lockPosition(id, null, transaction);
    await requireAnotherPosition(item.shipmentId, transaction);
    await item.destroy({ transaction });
  });
  res.status(204).end();
}
