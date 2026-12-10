import { httpError } from "./errors.js";
import { listOptions } from "./query.js";

export async function listRecords(model, resource, query, include) {
  const { page, pageSize, ...options } = listOptions(resource, query);
  const { rows, count } = await model.findAndCountAll({ ...options, include, subQuery: false });
  return {
    items: rows,
    total: count,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(count / pageSize)),
  };
}

export async function requireRecord(model, id, options = {}) {
  const record = await model.findByPk(id, options);
  if (!record) throw httpError(404, "Запись с таким ID не найдена.");
  return record;
}

export async function recordExists(model, id) {
  return Boolean(await model.findByPk(id, { attributes: ["id"] }));
}

export async function requireReference(model, id, label, transaction) {
  if (id !== null && !await model.findByPk(id, { attributes: ["id"], transaction })) {
    throw httpError(409, `${label} с таким ID не существует.`);
  }
}
