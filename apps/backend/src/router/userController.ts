import express, { type NextFunction, type Response } from "express";
import type { AuthRequest } from "../types.js";
import {
  authenticationHandler,
  getAuth,
} from "../middleware/authenticationHandler.js";
import { checkRole } from "../middleware/roleHandler.js";
import { getUserById } from "../services/userService.js";

export const router = express.Router({ mergeParams: true });

router.get(
  "/me",
  authenticationHandler,
  checkRole("user"),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const auth = getAuth(req);
      const user = await getUserById(auth.sub);
      res.status(200).json(user);
    } catch (error: unknown) {
      next(error);
    }
  },
);
