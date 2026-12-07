import dotenv from "dotenv";
import app from "./app";
import { poolConnection } from "./config/db";

dotenv.config();

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  console.log(`Server CUTSPACE berjalan di http://localhost:${PORT}`);
  
  try {
    const connection = await poolConnection.getConnection();
      console.log("Berhasil terhubung ke database Mysql (MAMP)");
      connection.release();
  } catch (error) {
    console.error("Gagal terhubung ke database MySQL", error)
  }
});