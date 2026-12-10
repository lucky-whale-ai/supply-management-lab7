import { Router } from "express";
import * as orders from "../controllers/orders.js";

export const ordersRouter = Router();

ordersRouter.get("/", orders.list);
ordersRouter.get("/:id/exists", orders.exists);
ordersRouter.get("/:id", orders.get);
ordersRouter.post("/", orders.create);
ordersRouter.put("/:id", orders.update);
ordersRouter.delete("/:id", orders.remove);
