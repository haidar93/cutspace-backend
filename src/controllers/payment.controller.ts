import { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { db } from "../config/db";
import { payments, bookings } from "../db/schema";
import { createPaymentSchema } from "../validations/payment.validation";

export const createPayment = async (req: Request, res: Response) => {
  try {
    const validatedData = createPaymentSchema.parse(req.body);

    const booking = await db.select().from(bookings).where(eq(bookings.id, validatedData.bookingId));
    if (booking.length === 0) {
      return res.status(404).json({ message: "Booking tidak ditemukan" });
    }

    const existingPayment = await db.select().from(payments).where(eq(payments.bookingId, validatedData.bookingId));
    if (existingPayment.length > 0) {
      return res.status(400).json({ message: "Booking ini sudah memiliki data pembayaran" });
    }

    const result = await db.insert(payments).values({
      bookingId: validatedData.bookingId,
      amount: validatedData.amount,
      method: validatedData.method,
      status: "paid",
      proofUrl: validatedData.proofUrl,
      paidAt: new Date(),
    });

    res.status(201).json({
      message: "Pembayaran berhasil dicatat",
      data: { id: result[0].insertId, ...validatedData, status: "paid" },
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ message: "Validasi gagal", errors: error.errors });
    }
    res.status(500).json({ message: "Terjadi kesalahan pada server", error: error.message });
  }
};

export const getAllPayments = async (req: Request, res: Response) => {
  try {
    const allPayments = await db.select().from(payments);
    res.status(200).json({
      message: "Berhasil mengambil riwayat pembayaran",
      data: allPayments,
    });
  } catch (error: any) {
    res.status(500).json({ message: "Terjadi kesalahan pada server", error: error.message });
  }
};