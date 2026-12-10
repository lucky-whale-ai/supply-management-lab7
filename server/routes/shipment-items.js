import { Router } from "express";
import * as shipmentItems from "../controllers/shipment-items.js";

export const shipmentItemsRouter = Router();

shipmentItemsRouter.get("/", shipmentItems.list);
shipmentItemsRouter.get("/:id/exists", shipmentItems.exists);
shipmentItemsRouter.get("/:id", shipmentItems.get);
shipmentItemsRouter.post("/", shipmentItems.create);
shipmentItemsRouter.put("/:id", shipmentItems.update);
shipmentItemsRouter.delete("/:id", shipmentItems.remove);
