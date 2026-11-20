import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { db } from "../config/db";
import { users } from "../db/schema";
import { registerSchema } from "../validations/auth.validation";
import { loginSchema } from "../validations/auth.validation";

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

export const login = async (req: Request, res: Response) => {
  try {
    const validatedData = loginSchema.parse(req.body);

    const user = await db.select().from(users).where(eq(users.email, validatedData.email));
    if(user.length === 0) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    const isPasswordValid = await bcrypt.compare(validatedData.password, user[0].password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    const token = jwt.sign(
      { id: user [0].id, role: user [0].role },
      process.env.JWT_SECRET as string,
      { expiresIn: process.env.JWT_EXPIRES_IN as any }
    );

    res.status(200).json({
      message: "Login berhasil",
      token,
      user: {
        id: user[0].id,
        name: user[0].name,
        email: user[0].email,
        role: user[0].role,
      },
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ message: "Validasi gagal", errors: error.errors });
    }
    res.status(500).json({ message: "Terjadi kesalahan pada server", error: error.message });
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