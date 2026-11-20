import express, { Request, Response } from "express";
import authRoutes from "./routes/auth.route"

const app = express();

app.use(express.json());

app.get("/api/health", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    message: "CUTSPACE API berjalan",
  });
});

app.use("/api/auth", authRoutes);

export default app;