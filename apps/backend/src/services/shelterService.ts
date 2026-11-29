import {
  findShelterById,
  updateShelterById,
} from "../repositories/shelterRepository.js";
import type { Shelter, UpdateShelterInput } from "../types.js";
import { NotFoundError } from "../errors/errors.js";

export async function getShelterById(id: string): Promise<Shelter> {
  const shelter = await findShelterById(id);
  if (!shelter) {
    throw new NotFoundError("Shelter not found");
  }
  return shelter;
}

export async function updateShelter(
  shelterId: string,
  data: UpdateShelterInput,
): Promise<Shelter> {
  const updatedShelter = await updateShelterById(shelterId, data);
  if (!updatedShelter) {
    throw new NotFoundError("Shelter not found");
  }
  return updatedShelter;
}
