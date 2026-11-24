import { Router } from "express";
import { createPayment, getAllPayments } from "../controllers/payment.controller";
import { verifyToken, authorizeRole } from "../middlewares/auth.middleware";

const router = Router();

router.get("/", verifyToken, authorizeRole("admin"), getAllPayments);
router.post("/", verifyToken, authorizeRole("admin"), createPayment);

export default router;