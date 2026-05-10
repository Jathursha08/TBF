import bcrypt from "bcrypt";
import User from "../models/User.js";
import Request from "../models/Request.js";
import Trip from "../models/Trip.js";

const sanitizeUser = (userDoc) => {
  if (!userDoc) return null;
  const user = userDoc.toObject ? userDoc.toObject() : userDoc;
  delete user.password;
  if (user._id) user.id = user._id;
  return user;
};

const sanitizePublicProfile = (userDoc) => {
  if (!userDoc) return null;
  const u = userDoc.toObject ? userDoc.toObject() : userDoc;
  return {
    id: u._id,
    name: u.name,
    username: u.username,
    university: u.university,
    faculty: u.faculty,
    department: u.department,
    yearOfStudy: u.yearOfStudy || "",
    gender: u.gender || "",
    languages: u.languages || [],
    profilePicture: u.profilePicture || "",
    ratings: u.ratings || [],
  };
};

export const getUsers = async (req, res) => {
  const me = await User.findById(req.user.id);
  if (!me) return res.status(404).send("User not found");
  const users = await User.find({ university: me.university });
  res.send(users.map(sanitizePublicProfile));
};

export const getUser = async (req, res) => {
  const me = await User.findById(req.user.id);
  if (!me) return res.status(404).send("User not found");
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).send("User not found");
  const isSelf = me._id.toString() === user._id.toString();
  if (isSelf) return res.send(sanitizeUser(user));
  if (user.university !== me.university) {
    return res.status(403).send("You can only view profiles from your university");
  }
  res.send(sanitizePublicProfile(user));
};

export const updateUser = async (req, res) => {
  if (req.user.id.toString() !== req.params.id.toString()) {
    return res.status(403).send("Forbidden");
  }
  const payload = { ...req.body };
  delete payload.password;
  delete payload._id;
  const newPassword = payload.newPassword;
  delete payload.newPassword;

  if (payload.profilePicture !== undefined && !String(payload.profilePicture).trim()) {
    return res.status(400).send("Profile picture is required");
  }
  if (newPassword) {
    if (String(newPassword).length < 6) {
      return res.status(400).send("Password must be at least 6 characters");
    }
    payload.password = await bcrypt.hash(String(newPassword), 10);
  }

  // languages: accept as array or comma-separated string
  if (payload.languages && typeof payload.languages === "string") {
    payload.languages = payload.languages.split(",").map((l) => l.trim()).filter(Boolean);
  }

  await User.findByIdAndUpdate(req.params.id, payload);
  const updated = await User.findById(req.params.id);
  res.json(sanitizeUser(updated));
};

export const deleteUser = async (req, res) => {
  if (req.user.id !== req.params.id) {
    return res.status(403).send("Forbidden");
  }
  await User.findByIdAndDelete(req.params.id);
  res.send("User deleted");
};

// POST /users/:id/ratings — add a rating from an accepted travel partner
export const addRating = async (req, res) => {
  try {
    const targetId = req.params.id;
    const fromId = req.user.id.toString();

    if (targetId === fromId) {
      return res.status(400).send("You cannot rate yourself");
    }

    // Check accepted partner relationship
    const fromUser = await User.findById(fromId);
    const targetTrips = await Trip.find({ ownerId: targetId });
    const targetTripIds = targetTrips.map((t) => t._id.toString());

    const accepted = await Request.findOne({
      requesterId: fromId,
      tripId: { $in: targetTripIds },
      status: "Accepted",
    }) || await (async () => {
      const myTrips = await Trip.find({ ownerId: fromId });
      const myTripIds = myTrips.map((t) => t._id.toString());
      return await Request.findOne({
        requesterId: targetId,
        tripId: { $in: myTripIds },
        status: "Accepted",
      });
    })();

    if (!accepted) {
      return res.status(403).send("You can only rate accepted travel partners");
    }

    const { score, comment } = req.body;
    if (!score || score < 1 || score > 5) {
      return res.status(400).send("Score must be between 1 and 5");
    }

    const target = await User.findById(targetId);
    if (!target) return res.status(404).send("User not found");

    // Prevent duplicate rating from same user
    target.ratings = target.ratings.filter((r) => r.fromUserId !== fromId);
    target.ratings.push({
      fromUserId: fromId,
      fromUserName: fromUser?.name || "",
      score: Number(score),
      comment: comment || "",
    });
    await target.save();
    res.json({ message: "Rating added", ratings: target.ratings });
  } catch (err) {
    res.status(500).send(err.message);
  }
};
