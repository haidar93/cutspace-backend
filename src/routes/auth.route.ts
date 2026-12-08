import { Router } from "express";
import { register, login, getMe, updateProfile, uploadAvatar } from "../controllers/auth.controller";
import { verifyToken } from "../middlewares/auth.middleware";
import { upload } from "../middlewares/upload.middleware";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", verifyToken, getMe); 
router.put("/me", verifyToken, updateProfile);
router.put("/avatar", verifyToken, upload.single('avatar'), uploadAvatar);

export default router;