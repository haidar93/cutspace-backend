import express, { Request, Response } from "express";
import authRoutes from "./routes/auth.route";
import serviceRoutes from "./routes/service.route";
import barberRoutes from "./routes/barber.route"
import userRoutes from "./routes/user.route";

const app = express();

app.use(express.json());

app.get("/api/health", (req: Request, res: Response) => {
  res.json({ status: "ok", message: "CUTSPACE API berjalan" });
});

app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/barbers", barberRoutes);
app.use("/api/users", userRoutes);

export default app;