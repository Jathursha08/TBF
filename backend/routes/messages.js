import express from "express";
import { getMessages, sendMessage, getUnreadCount } from "../controllers/messages.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/unread-count", authMiddleware, getUnreadCount);
router.get("/:requestId", authMiddleware, getMessages);
router.post("/:requestId", authMiddleware, sendMessage);

export default router;
