import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

// 1. Cek variabel .env yang wajib ada (langsung ketahuan saat server start)
const requiredEnv = [
  "DB_HOST",
  "DB_PORT",
  "DB_USER",
  "DB_PASSWORD",
  "DB_NAME",
  "JWT_SECRET",
  "JWT_EXPIRES_IN",
];
const missingEnv = requiredEnv.filter((key) => !process.env[key]);
if (missingEnv.length > 0) {
  console.error("❌ .env belum lengkap. Variabel yang hilang:", missingEnv.join(", "));
}

// 2. SSL Aiven
//    - Kalau DB_CA_PATH diisi (path ke file ca.pem dari Aiven), pakai verifikasi penuh (paling aman).
//    - Kalau tidak, pakai mode longgar (cukup untuk demo/presentasi).
const ssl = process.env.DB_CA_PATH
  ? { ca: fs.readFileSync(process.env.DB_CA_PATH, "utf8"), rejectUnauthorized: true }
  : { rejectUnauthorized: false };

export const poolConnection = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl,
  connectTimeout: 10000,
  waitForConnections: true,
  connectionLimit: 5, // Aiven (free/starter) membatasi jumlah koneksi
  enableKeepAlive: true,
});

// 3. Tes koneksi saat server start -> hasilnya langsung muncul di terminal
poolConnection
  .getConnection()
  .then((conn) => {
    console.log("✅ Terhubung ke database Aiven");
    conn.release();
  })
  .catch((err) => {
    console.error("❌ Gagal konek ke database:", err.code, "-", err.message);
  });

export const db = drizzle(poolConnection);