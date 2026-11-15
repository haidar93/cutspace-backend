import express, { Request, Response } from "express";

const app = express();

app.use(express.json());

app.get("/api/health", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    message: "CUTSPACE API berjalan",
  });
});

export default app;