import express from "express";
import {
  createTrip,
  getTrips,
  getTrip,
  updateTrip,
  deleteTrip,
} from "../controllers/trips.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, getTrips);
router.get("/:id", authMiddleware, getTrip);
router.post("/", authMiddleware, createTrip);
router.patch("/:id", authMiddleware, updateTrip);
router.delete("/:id", authMiddleware, deleteTrip);

export default router;
