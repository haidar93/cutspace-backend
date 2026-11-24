import { z } from "zod";

export const createBookingSchema = z.object({
  barberId: z.number().int().positive("Barber ID harus valid"),
  serviceId: z.number().int().positive("Service ID harus valid"),
  bookingDate: z.string().datetime("Format tanggal harus ISO string (YYYY-MM-DDTHH:mm:ssZ)"),
  paymentMethod: z.enum(["cash", "transfer"]),
  notes: z.string().optional(),
});