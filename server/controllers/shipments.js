import { sequelize } from "../database.js";
import { httpError } from "../errors.js";
import { Order, Product, Shipment, ShipmentItem } from "../models.js";
import { listRecords, recordExists, requireRecord, requireReference } from "../records.js";
import { normalizeBody, positionFields, positiveInteger } from "../validation.js";

const fields = {
  number: { label: "Номер отгрузки" },
  shippedAt: { type: "date", label: "Дата отгрузки" },
  notes: { label: "Примечание", optional: true },
};

const include = [{
  model: ShipmentItem,
  as: "items",
  include: [{ model: Order, as: "order", include: [{ model: Product, as: "product" }] }],
}];

export async function list(req, res) {
  res.json(await listRecords(Shipment, "shipments", req.query));
}

export async function get(req, res) {
  const id = positiveInteger(req.params.id);
  res.json(await requireRecord(Shipment, id, { include }));
}

export async function exists(req, res) {
  const id = positiveInteger(req.params.id);
  res.json({ exists: await recordExists(Shipment, id) });
}

export async function create(req, res) {
  const { firstItem, ...body } = req.body ?? {};
  if (!firstItem) throw httpError(400, "Укажите первую позицию отгрузки.");
  const values = normalizeBody(body, fields);
  const position = normalizeBody(firstItem, positionFields);

  const shipment = await sequelize.transaction(async (transaction) => {
    await requireReference(Order, position.orderId, "Заказ", transaction);
    const record = await Shipment.create(values, { transaction });
    await ShipmentItem.create({ ...position, shipmentId: record.id }, { transaction });
    return requireRecord(Shipment, record.id, { include, transaction });
  });
  res.status(201).json(shipment);
}

export async function update(req, res) {
  const id = positiveInteger(req.params.id);
  const shipment = await requireRecord(Shipment, id);
  const values = normalizeBody(req.body, fields);
  await shipment.update(values);
  res.json(await requireRecord(Shipment, id, { include }));
}

export async function remove(req, res) {
  const id = positiveInteger(req.params.id);
  await sequelize.transaction(async (transaction) => {
    const shipment = await requireRecord(Shipment, id, { transaction, lock: true });
    await ShipmentItem.destroy({ where: { shipmentId: id }, transaction });
    await shipment.destroy({ transaction });
  });
  res.status(204).end();
}
