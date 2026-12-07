import { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { db } from "../config/db";
import { barbers, users } from "../db/schema";
import { createBarberSchema } from "../validations/barber.validation";

export const createBarber = async (req: Request, res: Response) => {
  try {
    const validatedData = createBarberSchema.parse(req.body);

    const user = await db.select().from(users).where(eq(users.id, validatedData.userId));
    if (user.length === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    const existingBarber = await db.select().from(barbers).where(eq(barbers.userId, validatedData.userId));
    if (existingBarber.length > 0) {
      return res.status(400).json({ message: "User ini sudah terdaftar sebagai barber" });
    }

    await db.update(users).set({ role: "barber" }).where(eq(users.id, validatedData.userId));

    const result = await db.insert(barbers).values({
      userId: validatedData.userId,
      bio: validatedData.bio,
      photoUrl: validatedData.photoUrl,
    });

    res.status(201).json({
      message: "Barber berhasil ditambahkan",
      data: {
        id: result[0].insertId,
        ...validatedData,
      },
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ message: "Validasi gagal", errors: error.errors });
    }
    res.status(500).json({ message: "Terjadi kesalahan pada server", error: error.message });
  }
};

export const getAllBarbers = async (req: Request, res: Response) => {
  try {
    const barbersData = await db.select({
      id: barbers.id,
      userId: barbers.userId, 
      bio: barbers.bio,
      photoUrl: barbers.photoUrl,
      name: users.name,
      email: users.email,
    })
    .from(barbers)
    .leftJoin(users, eq(barbers.userId, users.id));

    res.status(200).json({
      message: "Berhasil mengambil daftar barber",
      data: barbersData,
    });
  } catch (error: any) {
    res.status(500).json({ message: "Terjadi kesalahan pada server", error: error.message });
  }
};