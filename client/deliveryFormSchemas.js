import { z } from "zod";
import { maxShipmentItems } from "../shared/shipments.js";
import { isCalendarDate } from "./validation.js";

const requiredText = (length) => z.string().trim().min(1, "Заполните поле.").max(length, `Не более ${length} символов.`);
const date = z.string().refine(isCalendarDate, "Укажите существующую дату.");
const selection = z.string().regex(/^[1-9]\d*$/, "Выберите из списка.").refine((value) => Number(value) <= 2147483647, "Значение вне допустимого диапазона.");
const quantity = z.string().refine((value) => /^[1-9]\d*$/.test(value) && Number(value) <= 2147483647,
  "Укажите положительное целое число до 2147483647.");

export const orderSchema = z.object({
  customerName: requiredText(150),
  customerAddress: requiredText(250),
  customerPhone: requiredText(25).refine((value) => /^\+?[\d ()-]+$/.test(value) && value.replace(/\D/g, "").length >= 7,
    "Укажите минимум 7 цифр. Допустимы +, пробелы, скобки и дефисы."),
  contractNumber: requiredText(40),
  contractDate: date,
  productId: selection,
  plannedQuantity: quantity,
});

const positions = z.array(z.object({ productId: selection, orderId: selection, quantity }))
  .min(1, "Добавьте хотя бы одну позицию.")
  .max(maxShipmentItems, `Не более ${maxShipmentItems} позиций.`)
  .superRefine((items, ctx) => {
    const orders = new Set();
    items.forEach(({ orderId }, index) => {
      if (!orderId) return;
      if (orders.has(orderId)) {
        ctx.addIssue({ code: "custom", path: [index, "orderId"], message: "Этот заказ уже есть в отгрузке." });
      }
      orders.add(orderId);
    });
  });

export const shipmentSchema = z.object({
  number: requiredText(40),
  shippedAt: date,
  notes: z.string().trim().max(1000, "Не более 1000 символов."),
  items: positions,
});
