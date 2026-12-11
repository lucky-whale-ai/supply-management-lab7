import { Router } from "express";
import { requireAdmin, requireUser } from "../session.js";
import * as shipments from "../controllers/shipments.js";

export const shipmentsRouter = Router();
shipmentsRouter.use(requireUser);

shipmentsRouter.get("/", shipments.list);
shipmentsRouter.get("/:id/exists", shipments.exists);
shipmentsRouter.get("/:id", shipments.get);
shipmentsRouter.post("/", requireAdmin, shipments.create);
shipmentsRouter.put("/:id", requireAdmin, shipments.update);
shipmentsRouter.delete("/:id", requireAdmin, shipments.remove);
