import { Request, Response } from "express";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "../config/db";
import { bookings, users, services } from "../db/schema";
import { createBookingSchema } from "../validations/booking.validation";

export const createBooking = async (req: Request, res: Response) => {
  try {
    const customerId = req.user?.id;
    const validatedData = createBookingSchema.parse(req.body);

    const service = await db.select().from(services).where(eq(services.id, validatedData.serviceId));
    if (service.length === 0) {
      return res.status(404).json({ message: "Layanan tidak ditemukan" });
    }

    const bookingDateTime = new Date(validatedData.bookingDate);
    const conflict = await db.select().from(bookings).where(
      and(
        eq(bookings.barberId, validatedData.barberId),
        eq(bookings.bookingDate, bookingDateTime),
        inArray(bookings.status, ["pending", "confirmed", "in_progress"])
      )
    );

    if (conflict.length > 0) {
      return res.status(400).json({ message: "Jadwal barber pada waktu tersebut sudah dibooking." });
    }

    const result = await db.insert(bookings).values({
      customerId: customerId!,
      barberId: validatedData.barberId,
      serviceId: validatedData.serviceId,
      bookingDate: bookingDateTime,
      totalPrice: service[0].price,
      paymentMethod: validatedData.paymentMethod,
      status: "pending",
      notes: validatedData.notes,
    });

    res.status(201).json({
      message: "Booking berhasil dibuat, menunggu konfirmasi Admin",
      data: { id: result[0].insertId, ...validatedData, totalPrice: service[0].price },
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ message: "Validasi gagal", errors: error.errors });
    }
    res.status(500).json({ message: "Terjadi kesalahan pada server", error: error.message });
  }
};

export const getAllBookingsAdmin = async (req: Request, res: Response) => {
  try {
    const allBookings = await db.select({
      id: bookings.id,
      bookingDate: bookings.bookingDate,
      status: bookings.status,
      totalPrice: bookings.totalPrice,
      paymentMethod: bookings.paymentMethod,
      customerName: users.name,
    })
    .from(bookings)
    .leftJoin(users, eq(bookings.customerId, users.id));

    const rawBookings = await db.select().from(bookings);
    
    res.status(200).json({
      message: "Berhasil mengambil semua booking",
      data: rawBookings,
    });
  } catch (error: any) {
    res.status(500).json({ message: "Terjadi kesalahan pada server", error: error.message });
  }
};

export const updateBookingStatus = async (req: Request, res: Response) => {
  try {
    const bookingId = Number(req.params.id);
    const { status } = req.body;

    if (!["confirmed", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Status tidak valid. Hanya bisa 'confirmed' atau 'rejected'." });
    }

    const result = await db.update(bookings)
      .set({ status })
      .where(eq(bookings.id, bookingId));

    if (result[0].affectedRows === 0) {
      return res.status(404).json({ message: "Booking tidak ditemukan" });
    }

    res.status(200).json({ message: `Booking berhasil diubah menjadi ${status}` });
  } catch (error: any) {
    res.status(500).json({ message: "Terjadi kesalahan pada server", error: error.message });
  }
};

export const getMySchedule = async (req: Request, res: Response) => {
  try {
    const barberId = req.user?.id;

    const myBookings = await db.select()
      .from(bookings)
      .where(eq(bookings.barberId, barberId!));

    res.status(200).json({
      message: "Berhasil mengambil jadwal barber",
      data: myBookings,
    });
  } catch (error: any) {
    res.status(500).json({ message: "Terjadi kesalahan pada server", error: error.message });
  }
};

export const updateJobStatus = async (req: Request, res: Response) => {
  try {
    const bookingId = Number(req.params.id);
    const barberId = req.user?.id;
    const { status } = req.body; 

    if (!["in_progress", "completed"].includes(status)) {
      return res.status(400).json({ message: "Status tidak valid. Hanya bisa 'in_progress' atau 'completed'." });
    }

    const booking = await db.select().from(bookings).where(eq(bookings.id, bookingId));
    
    if (booking.length === 0) {
      return res.status(404).json({ message: "Booking tidak ditemukan" });
    }

    if (booking[0].barberId !== barberId) {
      return res.status(403).json({ message: "Forbidden. Anda tidak berhak mengubah booking ini." });
    }

    await db.update(bookings).set({ status }).where(eq(bookings.id, bookingId));

    res.status(200).json({ message: `Status pengerjaan berhasil diubah menjadi ${status}` });
  } catch (error: any) {
    res.status(500).json({ message: "Terjadi kesalahan pada server", error: error.message });
  }
};

export const getMyBookings = async (req: Request, res: Response) => {
  try {
    const customerId = req.user?.id;

    const myBookings = await db.select()
      .from(bookings)
      .where(eq(bookings.customerId, customerId!));

    res.status(200).json({
      message: "Berhasil mengambil riwayat booking",
      data: myBookings,
    });
  } catch (error: any) {
    res.status(500).json({ message: "Terjadi kesalahan pada server", error: error.message });
  }
};

export const cancelBooking = async (req: Request, res: Response) => {
  try {
    const bookingId = Number(req.params.id);
    const customerId = req.user?.id;

    const booking = await db.select().from(bookings).where(eq(bookings.id, bookingId));
    
    if (booking.length === 0) {
      return res.status(404).json({ message: "Booking tidak ditemukan" });
    }

    if (booking[0].customerId !== customerId) {
      return res.status(403).json({ message: "Forbidden. Anda tidak berhak membatalkan booking ini." });
    }

    if (booking[0].status !== "pending") {
      return res.status(400).json({ 
        message: `Booking tidak bisa dibatalkan karena statusnya sudah ${booking[0].status}. Silakan hubungi Admin.` 
      });
    }

    await db.update(bookings).set({ status: "cancelled" }).where(eq(bookings.id, bookingId));

    res.status(200).json({ message: "Booking berhasil dibatalkan" });
  } catch (error: any) {
    res.status(500).json({ message: "Terjadi kesalahan pada server", error: error.message });
  }
};