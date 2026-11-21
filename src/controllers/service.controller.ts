import { Request, Response } from "express";
import { db } from "../config/db";
import { services } from "../db/schema";
import { createServiceSchema, updateServiceSchema } from "../validations/service.validation";
import { eq } from "drizzle-orm";

export const createService = async (req: Request, res: Response) => {
  try {
    const validatedData = createServiceSchema.parse(req.body);

    const result = await db.insert(services).values({
      name: validatedData.name,
      description: validatedData.description,
      price: validatedData.price,
      duration: validatedData.duration,
    });

    res.status(201).json({
      message: "Layanan berhasil ditambahkan",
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

export const getAllServices = async (req: Request, res: Response) => {
  try {
    const isActiveQuery = req.query.active;
    
    let servicesData;

    if (isActiveQuery === "true") {
      servicesData = await db.select().from(services).where(eq(services.isActive, true));
    } else {
      servicesData = await db.select().from(services);
    }

    res.status(200).json({
      message: "Berhasil mengambil daftar layanan",
      data: servicesData,
    });
  } catch (error: any) {
    res.status(500).json({ message: "Terjadi kesalahan pada server", error: error.message });
  }
};

export const updateService = async (req: Request, res: Response) => {
  try {
    const serviceId = Number(req.params.id);
    const validatedData = updateServiceSchema.parse(req.body);

    // Lakukan update ke database
    const result = await db.update(services)
      .set(validatedData)
      .where(eq(services.id, serviceId));

    // Cek apakah ada baris yang berubah
    if (result[0].affectedRows === 0) {
      return res.status(404).json({ message: "Layanan tidak ditemukan" });
    }

    res.status(200).json({ message: "Layanan berhasil diperbarui" });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ message: "Validasi gagal", errors: error.errors });
    }
    res.status(500).json({ message: "Terjadi kesalahan pada server", error: error.message });
  }
};

export const deleteService = async (req: Request, res: Response) => {
  try {
    const serviceId = Number(req.params.id);

    const result = await db.delete(services).where(eq(services.id, serviceId));

    if (result[0].affectedRows === 0) {
      return res.status(404).json({ message: "Layanan tidak ditemukan" });
    }

    res.status(200).json({ message: "Layanan berhasil dihapus" });
  } catch (error: any) {
    res.status(500).json({ message: "Terjadi kesalahan pada server", error: error.message });
  }
};