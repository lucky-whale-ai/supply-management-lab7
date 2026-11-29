import { Router } from "express";
import { sequelize } from "./database.js";
import { Product, Order, Shipment, ShipmentItem } from "./models.js";
import { httpError } from "./errors.js";
import { normalizeBody, positiveInteger } from "./validation.js";
import { listOptions } from "./query.js";
import { requireAdmin, requireUser } from "./session.js";
import { maxShipmentItems } from "../shared/shipments.js";

const orderInclude = [{ model: Product, as: "product" }];
const itemInclude = [{ model: Shipment, as: "shipment" }, { model: Order, as: "order", include: orderInclude }];
const positionFields = {
  orderId: { type: "integer", label: "Заказ" },
  quantity: { type: "integer", label: "Количество" },
};
const resources = {
  products: {
    model: Product,
    fields: {
      name: { label: "Название товара" }, price: { type: "money", label: "Цена" },
      photo: { label: "Фотография" }, description: { label: "Описание", optional: true },
    },
  },
  orders: {
    model: Order, include: orderInclude,
    fields: {
      customerName: { label: "Заказчик" }, customerAddress: { label: "Адрес" },
      customerPhone: { label: "Телефон" }, contractNumber: { label: "Номер договора" },
      contractDate: { type: "date", label: "Дата договора" },
      productId: { type: "integer", label: "Товар" }, plannedQuantity: { type: "integer", label: "Плановая поставка" },
    },
    references: [["productId", Product, "Товар"]],
  },
  shipments: {
    model: Shipment,
    fields: {
      number: { label: "Номер отгрузки" }, shippedAt: { type: "date", label: "Дата отгрузки" },
      notes: { label: "Примечание", optional: true },
    },
    detailInclude: [{ model: ShipmentItem, as: "items", include: [{ model: Order, as: "order", include: orderInclude }] }],
  },
  "shipment-items": {
    model: ShipmentItem, include: itemInclude,
    fields: {
      shipmentId: { type: "integer", label: "Отгрузка" },
      ...positionFields,
    },
    references: [["shipmentId", Shipment, "Отгрузка"], ["orderId", Order, "Заказ"]],
  },
};

async function requireRecord(config, id, detailed = false, transaction) {
  const record = await config.model.findByPk(id, {
    include: detailed ? config.detailInclude || config.include : config.include,
    transaction,
  });
  if (!record) throw httpError(404, "Запись с таким ID не найдена.");
  return record;
}

async function checkReferences(references, values, transaction) {
  for (const [field, model, label] of references || []) {
    if (values[field] !== null && !await model.findByPk(values[field], { attributes: ["id"], transaction })) {
      throw httpError(409, `${label} с таким ID не существует.`);
    }
  }
}

async function createShipment(body) {
  const { firstItem, items, ...fields } = body ?? {};
  if (firstItem !== undefined && items !== undefined) {
    throw httpError(400, "Передайте позиции в одном поле: items или firstItem.");
  }
  const list = items === undefined && firstItem ? [firstItem] : items;
  if (!Array.isArray(list) || list.length < 1 || list.length > maxShipmentItems) {
    throw httpError(400, `Укажите от 1 до ${maxShipmentItems} позиций отгрузки.`);
  }
  const values = normalizeBody(fields, resources.shipments.fields);
  const positions = list.map((item) => normalizeBody(item, positionFields));
  if (positions.some(({ orderId, quantity }) => orderId === null || quantity === null)) {
    throw httpError(400, "Для каждой позиции укажите заказ и количество.");
  }
  const orderIds = new Set(positions.map(({ orderId }) => orderId));
  if (orderIds.size !== positions.length) throw httpError(409, "Заказ уже добавлен в эту отгрузку.");

  return sequelize.transaction(async (transaction) => {
    const count = await Order.count({ where: { id: [...orderIds] }, transaction });
    if (count !== orderIds.size) throw httpError(409, "Заказ с таким ID не существует.");
    const shipment = await Shipment.create(values, { transaction });
    for (const position of positions) {
      await ShipmentItem.create({ ...position, shipmentId: shipment.id }, { transaction });
    }
    return requireRecord(resources.shipments, shipment.id, true, transaction);
  });
}

async function changePosition(id, values) {
  return sequelize.transaction(async (transaction) => {
    const original = await ShipmentItem.findByPk(id, { transaction });
    if (!original) throw httpError(404, "Запись с таким ID не найдена.");
    const shipmentId = original.shipmentId;
    const targetId = values?.shipmentId ?? shipmentId;

    // Блокируем отгрузки в порядке ID, чтобы одновременные операции не убрали последние позиции.
    await Shipment.findAll({
      where: { id: [...new Set([shipmentId, targetId])] },
      order: [["id", "ASC"]], transaction, lock: true,
    });
    const item = await ShipmentItem.findByPk(id, { transaction });
    if (!item) throw httpError(404, "Запись с таким ID не найдена.");
    if (item.shipmentId !== shipmentId) throw httpError(409, "Позицию уже перенесли. Обновите данные и повторите действие.");

    if (!values || targetId !== shipmentId) {
      const count = await ShipmentItem.count({ where: { shipmentId }, transaction });
      if (count === 1) throw httpError(409, "В отгрузке должна остаться хотя бы одна позиция.");
    }
    if (!values) return item.destroy({ transaction });
    const config = resources["shipment-items"];
    await checkReferences(config.references, values, transaction);
    await item.update(values, { transaction });
    return requireRecord(config, id, true, transaction);
  });
}

async function deleteShipment(id) {
  await sequelize.transaction(async (transaction) => {
    const shipment = await Shipment.findByPk(id, { transaction, lock: true });
    if (!shipment) throw httpError(404, "Запись с таким ID не найдена.");
    await ShipmentItem.destroy({ where: { shipmentId: id }, transaction });
    await shipment.destroy({ transaction });
  });
}

// У четырёх сущностей одинаковые HTTP-операции; поля и связи задаются выше.
export const api = Router();
api.get("/health", (req, res) => res.json({ status: "ok" }));
for (const [resource, config] of Object.entries(resources)) {
  const router = Router();
  router.use(requireUser);
  router.get("/", async (req, res) => {
    const { page, pageSize, ...options } = listOptions(resource, req.query);
    const result = await config.model.findAndCountAll({ ...options, include: config.include, subQuery: false });
    res.json({ items: result.rows, total: result.count, page, pageSize, totalPages: Math.max(1, Math.ceil(result.count / pageSize)) });
  });
  router.get("/:id/exists", async (req, res) => {
    const record = await config.model.findByPk(positiveInteger(req.params.id), { attributes: ["id"] });
    res.json({ exists: Boolean(record) });
  });
  router.get("/:id", async (req, res) => res.json(await requireRecord(config, positiveInteger(req.params.id), true)));
  router.post("/", requireAdmin, async (req, res) => {
    if (resource === "shipments") return res.status(201).json(await createShipment(req.body));
    const values = normalizeBody(req.body, config.fields);
    await checkReferences(config.references, values);
    const record = await config.model.create(values);
    res.status(201).json(await requireRecord(config, record.id, true));
  });
  router.put("/:id", requireAdmin, async (req, res) => {
    const id = positiveInteger(req.params.id);
    if (resource === "shipment-items") return res.json(await changePosition(id, normalizeBody(req.body, config.fields)));
    const record = await requireRecord(config, id);
    const values = normalizeBody(req.body, config.fields);
    await checkReferences(config.references, values);
    await record.update(values);
    res.json(await requireRecord(config, record.id, true));
  });
  router.delete("/:id", requireAdmin, async (req, res) => {
    const id = positiveInteger(req.params.id);
    if (resource === "shipments") {
      await deleteShipment(id);
    } else if (resource === "shipment-items") {
      await changePosition(id);
    } else {
      const record = await requireRecord(config, id);
      await record.destroy();
    }
    res.status(204).end();
  });
  api.use(`/${resource}`, router);
}
api.use((req, res) => res.status(404).json({ error: "Сервис не найден." }));
