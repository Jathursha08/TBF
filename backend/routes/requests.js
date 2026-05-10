import express from "express";
import { createRequest, getRequests, updateRequest, markAcceptedSeen } from "../controllers/requests.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, getRequests);
router.post("/", authMiddleware, createRequest);
router.patch("/:id", authMiddleware, updateRequest);
router.patch("/:id/mark-seen", authMiddleware, markAcceptedSeen);

export default router;
