import { Router } from "express";
import { requireAdmin, requireUser } from "../session.js";
import * as orders from "../controllers/orders.js";

export const ordersRouter = Router();
ordersRouter.use(requireUser);

ordersRouter.get("/", orders.list);
ordersRouter.get("/:id/exists", orders.exists);
ordersRouter.get("/:id", orders.get);
ordersRouter.post("/", requireAdmin, orders.create);
ordersRouter.put("/:id", requireAdmin, orders.update);
ordersRouter.delete("/:id", requireAdmin, orders.remove);
