import { findUserById } from "../repositories/userRepository.js";
import type { User } from "../types.js";
import { NotFoundError } from "../errors/errors.js";

export async function getUserById(id: string): Promise<User> {
  const user = await findUserById(id);
  if (!user) {
    throw new NotFoundError("User not found");
  }
  return user;
}
