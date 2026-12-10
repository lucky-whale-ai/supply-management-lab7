import { Router } from "express";
import { productsRouter } from "./routes/products.js";
import { ordersRouter } from "./routes/orders.js";
import { shipmentsRouter } from "./routes/shipments.js";
import { shipmentItemsRouter } from "./routes/shipment-items.js";

export const api = Router();

api.get("/health", (req, res) => res.json({ status: "ok" }));
api.use("/products", productsRouter);
api.use("/orders", ordersRouter);
api.use("/shipments", shipmentsRouter);
api.use("/shipment-items", shipmentItemsRouter);
api.use((req, res) => res.status(404).json({ error: "Сервис не найден." }));
