import { Router } from "express";
import { Op } from "sequelize";
import { sequelize } from "./database.js";
import { httpError } from "./errors.js";
import { Order, Product, Shipment, ShipmentItem } from "./models.js";
import { requireUser } from "./session.js";

async function reportYears() {
  const rows = await Order.findAll({
    attributes: [[sequelize.fn("date_part", "year", sequelize.col("contractDate")), "year"]],
    group: ["year"],
    raw: true,
  });
  return rows.map(({ year }) => Number(year)).sort((left, right) => right - left);
}

async function annualOrders(year) {
  const prefix = String(year).padStart(4, "0");
  const period = { [Op.between]: [`${prefix}-01-01`, `${prefix}-12-31`] };
  return Order.findAll({
    attributes: ["id", "customerName", "plannedQuantity"],
    where: { contractDate: period },
    include: [
      { model: Product, as: "product", attributes: ["id", "name", "price"] },
      {
        model: ShipmentItem, as: "shipmentItems", attributes: ["id", "quantity"], required: false,
        include: [
          { model: Shipment, as: "shipment", attributes: ["shippedAt"], where: { shippedAt: period }, required: true },
        ],
      },
    ],
  });
}

function summarize(orders) {
  const products = new Map();
  const monthly = Array(12).fill(0);
  const totals = { plan: 0, fact: 0, variance: 0 };

  for (const order of orders) {
    const { id, name, price } = order.product;
    if (!products.has(id)) {
      products.set(id, {
        productId: id, productName: name, price: Number(price),
        customers: new Map(), plan: 0, fact: 0, variance: 0,
      });
    }
    const product = products.get(id);
    const { customerName, plannedQuantity } = order;
    if (!product.customers.has(customerName)) {
      product.customers.set(customerName, { customerName, plan: 0, fact: 0, variance: 0 });
    }
    const customer = product.customers.get(customerName);

    let shipped = 0;
    for (const { quantity, shipment } of order.shipmentItems) {
      const month = Number(shipment.shippedAt.slice(5, 7)) - 1;
      monthly[month] += quantity;
      shipped += quantity;
    }
    // План одного заказа учитывается один раз, даже если его отгружали частями.
    for (const summary of [customer, product, totals]) {
      summary.plan += plannedQuantity;
      summary.fact += shipped;
      summary.variance = summary.fact - summary.plan;
    }
  }

  const groups = [...products.values()]
    .sort((left, right) => left.productName.localeCompare(right.productName, "ru") || left.productId - right.productId)
    .map(({ customers, ...product }) => ({
      ...product,
      rows: [...customers.values()].sort((left, right) => left.customerName.localeCompare(right.customerName, "ru")),
    }));
  return { monthly, groups, totals };
}

export const analytics = Router();

analytics.get("/", requireUser, async (req, res) => {
  const requestedYear = req.query.year;
  if (requestedYear !== undefined && (typeof requestedYear !== "string" || !/^\d{4}$/.test(requestedYear) || Number(requestedYear) === 0)) {
    throw httpError(400, "Укажите год четырьмя цифрами.");
  }

  const currentYear = new Date().getFullYear();
  const available = await reportYears();
  const year = requestedYear === undefined ? (available[0] ?? currentYear) : Number(requestedYear);
  const years = [...new Set([currentYear, year, ...available])].sort((left, right) => right - left);
  const summary = summarize(await annualOrders(year));
  res.json({ year, years, ...summary });
});
