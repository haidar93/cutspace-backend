import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { Readable } from "stream"; // <-- Diperbaiki (bukan stream/web)
import { db } from "../config/db";
import { users } from "../db/schema";
import { registerSchema } from "../validations/auth.validation";
import { loginSchema } from "../validations/auth.validation";
import cloudinary from "../config/cloudinary";

export const register = async (req: Request, res: Response) => {
  try {
    const validatedData = registerSchema.parse(req.body);

    const existingUser = await db.select().from(users).where(eq(users.email, validatedData.email));
    if (existingUser.length > 0) {
      return res.status(400).json({ message: "Email sudah digunakan" });
    }

    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    const result = await db.insert(users).values({
      name: validatedData.name,
      email: validatedData.email,
      password: hashedPassword,
      phone: validatedData.phone,
      role: "customer",
    });

    res.status(201).json({
      message: "Register berhasil",
      data: { id: result[0].insertId, name: validatedData.name, email: validatedData.email },
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ message: "Validasi gagal", errors: error.errors });
    }
    res.status(500).json({ message: "Terjadi kesalahan pada server", error: error.message });
  }
};

// Ganti HANYA fungsi `login` di auth.controller.ts dengan kode ini.
// Import lain di file tersebut tidak berubah.

export const login = async (req: Request, res: Response) => {
  try {
    const validatedData = loginSchema.parse(req.body);

    const user = await db.select().from(users).where(eq(users.email, validatedData.email));
    if (user.length === 0) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    const isPasswordValid = await bcrypt.compare(validatedData.password, user[0].password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    // Pastikan JWT_SECRET ada (sering hilang saat .env ditulis ulang)
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error("[LOGIN] JWT_SECRET belum diisi di .env");
      return res.status(500).json({ message: "Konfigurasi server belum lengkap (JWT_SECRET)" });
    }

    const token = jwt.sign(
      { id: user[0].id, role: user[0].role },
      secret,
      { expiresIn: (process.env.JWT_EXPIRES_IN || "7d") as any }
    );

    res.status(200).json({
      message: "Login berhasil",
      token,
      user: {
        id: user[0].id,
        name: user[0].name,
        email: user[0].email,
        role: user[0].role,
        avatarUrl: user[0].avatarUrl,
      },
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ message: "Validasi gagal", errors: error.errors });
    }

    // Drizzle membungkus error MySQL asli di `error.cause`
    const realMessage = error?.cause?.message ?? error?.message;

    console.error("❌ [LOGIN ERROR]", error);
    if (error?.cause) console.error("   ↳ Penyebab asli:", error.cause);

    res.status(500).json({
      message: "Terjadi kesalahan pada server",
      // detail hanya dikirim saat bukan production
      error: process.env.NODE_ENV === "production" ? undefined : realMessage,
    });
  }
};

export const getMe = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id; 

    const user = await db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      phone: users.phone,
      avatarUrl: users.avatarUrl, 
      createdAt: users.createdAt,
    }).from(users).where(eq(users.id, userId!));

    if (user.length === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    res.status(200).json({ message: "Berhasil mengambil data profil", data: user[0] });
  } catch (error: any) {
    res.status(500).json({ message: "Terjadi kesalahan pada server", error: error.message });
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { name, phone } = req.body;
    await db.update(users).set({ name, phone }).where(eq(users.id, userId!));
    res.status(200).json({ message: "Profil berhasil diperbarui" });
  } catch (error: any) {
    res.status(500).json({ message: "Terjadi kesalahan pada server" });
  }
};

export const uploadAvatar = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!req.file) {
      return res.status(400).json({ message: "File gambar tidak ditemukan" });
    }

    // Upload ke Cloudinary menggunakan stream
    const uploadPromise = new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: "cutspace_avatars" },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );
      Readable.from(req.file!.buffer).pipe(stream);
    });

    const result: any = await uploadPromise;

    // Simpan URL foto ke database
    await db.update(users).set({ avatarUrl: result.secure_url }).where(eq(users.id, userId!));

    res.status(200).json({ 
      message: "Foto profil berhasil diupdate", 
      avatarUrl: result.secure_url 
    });
  } catch (error: any) {
    res.status(500).json({ message: "Gagal upload foto", error: error.message });
  }
};