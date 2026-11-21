import { Router } from "express";
import { createService, getAllServices, updateService, deleteService } from "../controllers/service.controller";
import { verifyToken, authorizeRole } from "../middlewares/auth.middleware";

const router = Router();

router.get("/", getAllServices); 

router.post("/", verifyToken, authorizeRole("admin"), createService);
router.put("/:id", verifyToken, authorizeRole("admin"), updateService);
router.delete("/:id", verifyToken, authorizeRole("admin"), deleteService);


export default router;