import { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { db } from "../config/db";
import { users } from "../db/schema";

export const getAllCustomers = async (req: Request, res: Response) => {
  try {
    const customers = await db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      phone: users.phone,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.role, "customer"));

    res.status(200).json({
      message: "Berhasil mengambil daftar customer",
      data: customers,
    });
  } catch (error: any) {
    res.status(500).json({ message: "Terjadi kesalahan pada server", error: error.message });
  }
};