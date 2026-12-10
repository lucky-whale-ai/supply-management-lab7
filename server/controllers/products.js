import { Product } from "../models.js";
import { listRecords, recordExists, requireRecord } from "../records.js";
import { normalizeBody, positiveInteger } from "../validation.js";

const fields = {
  name: { label: "Название товара" },
  price: { type: "money", label: "Цена" },
  photo: { label: "Фотография" },
  description: { label: "Описание", optional: true },
};

export async function list(req, res) {
  const products = await listRecords(Product, "products", req.query);
  res.json(products);
}

export async function get(req, res) {
  const id = positiveInteger(req.params.id);
  const product = await requireRecord(Product, id);
  res.json(product);
}

export async function exists(req, res) {
  const id = positiveInteger(req.params.id);
  res.json({ exists: await recordExists(Product, id) });
}

export async function create(req, res) {
  const values = normalizeBody(req.body, fields);
  const product = await Product.create(values);
  res.status(201).json(await requireRecord(Product, product.id));
}

export async function update(req, res) {
  const id = positiveInteger(req.params.id);
  const product = await requireRecord(Product, id);
  const values = normalizeBody(req.body, fields);
  await product.update(values);
  res.json(await requireRecord(Product, id));
}

export async function remove(req, res) {
  const id = positiveInteger(req.params.id);
  const product = await requireRecord(Product, id);
  await product.destroy();
  res.status(204).end();
}
