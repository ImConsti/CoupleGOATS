import { db } from "../db/db.js";
import { users } from "../db/schema.js";
import { mapDatabaseError } from "../errors/map-database-error.js";
import { DatabaseError } from "../errors/errors.js";
import type { UpdateUserInput, User } from "../types.js";
import { eq } from "drizzle-orm";

export async function findUserByEmail(
  email: string,
): Promise<{ id: string; passwordHash: string; isAdmin: boolean } | undefined> {
  try {
    const user = await db.query.users.findFirst({
      where: (user, { eq }) => eq(user.email, email),
      columns: {
        id: true,
        passwordHash: true,
        isAdmin: true,
      },
    });
    if (!user) {
      return undefined;
    }
    return user;
  } catch (error: unknown) {
    throw mapDatabaseError(error);
  }
}

export async function userExistsById(id: string): Promise<boolean> {
  try {
    const user = await db.query.users.findFirst({
      where: (user, { eq }) => eq(user.id, id),
      columns: {
        id: true,
      },
    });
    return user !== undefined;
  } catch (error: unknown) {
    throw mapDatabaseError(error);
  }
}

export async function findUserById(id: string): Promise<User | undefined> {
  try {
    const user = await db.query.users.findFirst({
      where: (user, { eq }) => eq(user.id, id),
      columns: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        streetAddress: true,
        postalCode: true,
        city: true,
        isAdmin: true,
        houseType: true,
        hasGarden: true,
        hasChildren: true,
        roamingPossible: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!user) {
      return undefined;
    }
    return user;
  } catch (error: unknown) {
    throw mapDatabaseError(error);
  }
}

export async function createUser(
  user: typeof users.$inferInsert,
): Promise<{ id: string }> {
  try {
    const [created] = await db
      .insert(users)
      .values(user)
      .returning({ id: users.id });
    if (!created) {
      throw new DatabaseError("failed to create user");
    }
    return created;
  } catch (error: unknown) {
    throw mapDatabaseError(error);
  }
}

export async function updateUserById(
  id: string,
  data: UpdateUserInput,
): Promise<User | undefined> {
  try {
    const [updatedUser] = await db
      .update(users)
      .set(data)
      .where(eq(users.id, id))
      .returning({
        id: users.id,
        firstName: users.firstName,
        lastName: users.lastName,
        email: users.email,
        streetAddress: users.streetAddress,
        postalCode: users.postalCode,
        city: users.city,
        isAdmin: users.isAdmin,
        houseType: users.houseType,
        hasGarden: users.hasGarden,
        hasChildren: users.hasChildren,
        roamingPossible: users.roamingPossible,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      });
    if (!updatedUser) {
      return undefined;
    }
    return updatedUser;
  } catch (error: unknown) {
    throw mapDatabaseError(error);
  }
}
