import { Router } from "express";
import { createBarber, getAllBarbers } from "../controllers/barber.controller";
import { verifyToken, authorizeRole } from "../middlewares/auth.middleware";

const router = Router();

router.get("/", getAllBarbers);
router.post("/", verifyToken, authorizeRole("admin"), createBarber);

export default router;