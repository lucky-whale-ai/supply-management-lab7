import { Router } from "express";
import { requireAdmin, requireUser } from "../session.js";
import * as shipmentItems from "../controllers/shipment-items.js";

export const shipmentItemsRouter = Router();
shipmentItemsRouter.use(requireUser);

shipmentItemsRouter.get("/", shipmentItems.list);
shipmentItemsRouter.get("/:id/exists", shipmentItems.exists);
shipmentItemsRouter.get("/:id", shipmentItems.get);
shipmentItemsRouter.post("/", requireAdmin, shipmentItems.create);
shipmentItemsRouter.put("/:id", requireAdmin, shipmentItems.update);
shipmentItemsRouter.delete("/:id", requireAdmin, shipmentItems.remove);
