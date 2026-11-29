import {
  findUserById,
  updateUserById,
} from "../repositories/userRepository.js";
import type { UpdateUserInput, User } from "../types.js";
import { NotFoundError } from "../errors/errors.js";

export async function getUserById(id: string): Promise<User> {
  const user = await findUserById(id);
  if (!user) {
    throw new NotFoundError("User not found");
  }
  return user;
}

export async function updateUser(
  userId: string,
  data: UpdateUserInput,
): Promise<User> {
  const updatedUser = await updateUserById(userId, data);
  if (!updatedUser) {
    throw new NotFoundError("User not found");
  }
  return updatedUser;
}
