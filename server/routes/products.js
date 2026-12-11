import { Router } from "express";
import { requireAdmin, requireUser } from "../session.js";
import * as products from "../controllers/products.js";

export const productsRouter = Router();
productsRouter.use(requireUser);

productsRouter.get("/", products.list);
productsRouter.get("/:id/exists", products.exists);
productsRouter.get("/:id", products.get);
productsRouter.post("/", requireAdmin, products.create);
productsRouter.put("/:id", requireAdmin, products.update);
productsRouter.delete("/:id", requireAdmin, products.remove);
