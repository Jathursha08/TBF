import express from "express";
import { getUsers, getUser, updateUser, deleteUser, addRating } from "../controllers/users.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, getUsers);
router.get("/:id", authMiddleware, getUser);
router.patch("/:id", authMiddleware, updateUser);
router.delete("/:id", authMiddleware, deleteUser);
router.post("/:id/ratings", authMiddleware, addRating);

export default router;
