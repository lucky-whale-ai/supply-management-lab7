import { Router } from "express";
import * as shipments from "../controllers/shipments.js";

export const shipmentsRouter = Router();

shipmentsRouter.get("/", shipments.list);
shipmentsRouter.get("/:id/exists", shipments.exists);
shipmentsRouter.get("/:id", shipments.get);
shipmentsRouter.post("/", shipments.create);
shipmentsRouter.put("/:id", shipments.update);
shipmentsRouter.delete("/:id", shipments.remove);
