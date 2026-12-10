import { Router } from "express";
import * as products from "../controllers/products.js";

export const productsRouter = Router();

productsRouter.get("/", products.list);
productsRouter.get("/:id/exists", products.exists);
productsRouter.get("/:id", products.get);
productsRouter.post("/", products.create);
productsRouter.put("/:id", products.update);
productsRouter.delete("/:id", products.remove);
