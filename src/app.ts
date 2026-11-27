import express, { Request, Response } from "express";
import cors from "cors"; 
import authRoutes from "./routes/auth.route";
import serviceRoutes from "./routes/service.route";
import barberRoutes from "./routes/barber.route"
import userRoutes from "./routes/user.route";
import bookingRoutes from "./routes/booking.route";
import paymentRoutes from "./routes/payment.route";

const app = express();

app.use(cors());

app.use(express.json());

app.get("/api/health", (req: Request, res: Response) => {
  res.json({ status: "ok", message: "CUTSPACE API berjalan" });
});

app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/barbers", barberRoutes);
app.use("/api/users", userRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);

export default app;