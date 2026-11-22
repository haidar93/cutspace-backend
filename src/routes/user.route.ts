import { Router } from "express";
import { getAllCustomers } from "../controllers/user.controller";
import { verifyToken, authorizeRole } from "../middlewares/auth.middleware";

const router = Router();

router.get("/customers", verifyToken, authorizeRole("admin"), getAllCustomers);

export default router;