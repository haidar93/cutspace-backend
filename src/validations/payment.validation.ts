import { z } from "zod";

export const createPaymentSchema = z.object({
  bookingId: z.number().int().positive("Booking ID harus valid"),
  amount: z.number().int().positive("Nominal harus berupa angka positif"),
  method: z.enum(["cash", "transfer"]),
  proofUrl: z.string().url("Format URL tidak valid").optional(),
});