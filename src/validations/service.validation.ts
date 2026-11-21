import { z } from "zod";

export const createServiceSchema = z.object({
  name: z.string().min(3, "Nama layanan minimal 3 karakter"),
  description: z.string().optional(),
  price: z.number().int().positive("Harga harus berupa angka positif"),
  duration: z.number().int().positive("Durasi harus berupa angka positif (dalam menit)"),
});

export const updateServiceSchema = createServiceSchema.partial();