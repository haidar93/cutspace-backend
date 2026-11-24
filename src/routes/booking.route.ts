import { Router } from "express";
import { 
  createBooking, 
  getAllBookingsAdmin, 
  updateBookingStatus,
  getMySchedule,
  updateJobStatus,
  getMyBookings,
  cancelBooking,
} from "../controllers/booking.controller";
import { verifyToken, authorizeRole } from "../middlewares/auth.middleware";

const router = Router();

router.post("/", verifyToken, authorizeRole("customer"), createBooking);

router.get("/", verifyToken, authorizeRole("admin"), getAllBookingsAdmin);
router.patch("/:id/status", verifyToken, authorizeRole("admin"), updateBookingStatus);

router.get("/my-schedule", verifyToken, authorizeRole("barber"), getMySchedule);
router.patch("/:id/job-status", verifyToken, authorizeRole("barber"), updateJobStatus);

router.get("/my-bookings", verifyToken, authorizeRole("customer"), getMyBookings);
router.patch("/:id/cancel", verifyToken, authorizeRole("customer"), cancelBooking);

export default router;