import { db } from "../db/db.js";
import { animalShelters } from "../db/schema.js";
import { mapDatabaseError } from "../errors/map-database-error.js";
import { DatabaseError } from "../errors/errors.js";
import type { Shelter, UpdateShelterInput } from "../types.js";
import { eq } from "drizzle-orm";

export async function findShelterByEmail(
  email: string,
): Promise<{ id: string; passwordHash: string } | undefined> {
  try {
    const shelter = await db.query.animalShelters.findFirst({
      where: (shelter, { eq }) => eq(shelter.email, email),
      columns: {
        id: true,
        passwordHash: true,
      },
    });
    if (!shelter) {
      return undefined;
    }
    return shelter;
  } catch (error: unknown) {
    throw mapDatabaseError(error);
  }
}

export async function shelterExistsById(id: string): Promise<boolean> {
  try {
    const shelter = await db.query.animalShelters.findFirst({
      where: (shelter, { eq }) => eq(shelter.id, id),
      columns: {
        id: true,
      },
    });
    return shelter !== undefined;
  } catch (error: unknown) {
    throw mapDatabaseError(error);
  }
}

export async function createShelter(
  shelter: typeof animalShelters.$inferInsert,
): Promise<{ id: string }> {
  try {
    const [created] = await db
      .insert(animalShelters)
      .values(shelter)
      .returning({ id: animalShelters.id });
    if (!created) {
      throw new DatabaseError("failed to create shelter");
    }
    return created;
  } catch (error: unknown) {
    throw mapDatabaseError(error);
  }
}

export async function findShelterById(id: string): Promise<Shelter | undefined> {
  try {
    const shelter = await db.query.animalShelters.findFirst({
      where: (shelter, { eq }) => eq(shelter.id, id),
      columns: {
        id: true,
        name: true,
        email: true,
        streetAddress: true,
        postalCode: true,
        city: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!shelter) {
      return undefined;
    }
    return shelter;
  } catch (error: unknown) {
    throw mapDatabaseError(error);
  }
}

export async function updateShelterById(
  id: string,
  data: UpdateShelterInput,
): Promise<Shelter | undefined> {
  try {
    const [updatedShelter] = await db
      .update(animalShelters)
      .set(data)
      .where(eq(animalShelters.id, id))
      .returning({
        id: animalShelters.id,
        name: animalShelters.name,
        email: animalShelters.email,
        streetAddress: animalShelters.streetAddress,
        postalCode: animalShelters.postalCode,
        city: animalShelters.city,
        createdAt: animalShelters.createdAt,
        updatedAt: animalShelters.updatedAt,
      });
    if (!updatedShelter) {
      return undefined;
    }
    return updatedShelter;
  } catch (error: unknown) {
    throw mapDatabaseError(error);
  }
}
