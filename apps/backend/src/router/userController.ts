import express, { type NextFunction, type Response } from "express";
import type { AuthRequest } from "../types.js";
import {
  authenticationHandler,
  getAuth,
} from "../middleware/authenticationHandler.js";
import { checkRole } from "../middleware/roleHandler.js";
import { getUserById, updateUser } from "../services/userService.js";
import { zodValidation } from "../validation/zod-validation.js";
import { updateUserSchema } from "../validation/schemas.js";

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

router.patch(
  "/me",
  authenticationHandler,
  checkRole("user"),
  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const auth = getAuth(req);
      const request = zodValidation(updateUserSchema, req.body);
      const updatedUser = await updateUser(auth.sub, request);
      res.status(200).json(updatedUser);
    } catch (error: unknown) {
      next(error);
    }
  },
);
