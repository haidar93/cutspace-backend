import { z } from "zod";

export const createBarberSchema = z.object({
  userId: z.number().int().positive("User ID harus valid"),
  bio: z.string().optional(),
  photoUrl: z.string().url("Format URL foto tidak valid").optional(),
});