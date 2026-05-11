import express from "express";
import {
  registerUser,
  loginUser,
  adminLogin,
  getPendingUsers,
  approveUser,
  rejectUser,
  getAllUsers,
} from "../controllers/auth.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

// Admin routes
router.post("/admin/login", adminLogin);
router.get("/admin/users", adminMiddleware, getAllUsers);
router.get("/admin/pending", adminMiddleware, getPendingUsers);
router.patch("/admin/approve/:userId", adminMiddleware, approveUser);
router.delete("/admin/reject/:userId", adminMiddleware, rejectUser);

export default router;
