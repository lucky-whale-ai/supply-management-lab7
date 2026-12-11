import { Router } from "express";
import * as users from "../controllers/users.js";
import { requireAdmin, requireUser } from "../session.js";

export const usersRouter = Router();
usersRouter.use(requireUser, requireAdmin);

usersRouter.get("/", users.list);
usersRouter.put("/:id/role", users.changeRole);
usersRouter.delete("/:id", users.remove);
