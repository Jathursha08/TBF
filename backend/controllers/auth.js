import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const ADMIN_USERNAME = "admin@123";
const ADMIN_PASSWORD = "123456";

export const adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
      return res.status(401).send("Invalid admin credentials");
    }
    const token = jwt.sign({ admin: true, username }, process.env.JWT_SECRET, {
      expiresIn: "8h",
    });
    res.json({ token, admin: { username } });
  } catch (error) {
    res.status(500).send(error.message);
  }
};

export const getPendingUsers = async (req, res) => {
  try {
    const users = await User.find({ isApproved: false }).select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select("-password");
    res.json(users);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

export const approveUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findByIdAndUpdate(
      userId,
      { isApproved: true },
      { new: true }
    ).select("-password");
    if (!user) return res.status(404).send("User not found");
    res.json({ message: "User approved successfully", user });
  } catch (error) {
    res.status(500).send(error.message);
  }
};

export const rejectUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findByIdAndDelete(userId);
    if (!user) return res.status(404).send("User not found");
    res.json({ message: "User rejected and removed" });
  } catch (error) {
    res.status(500).send(error.message);
  }
};

export const registerUser = async (req, res) => {
  try {
    const {
      username, name, studentId, email, phone,
      university, faculty, department, profilePicture, password,
    } = req.body;

    if (!profilePicture || !String(profilePicture).trim()) {
      return res.status(400).send("Profile picture is required");
    }
    if (!faculty || !String(faculty).trim()) {
      return res.status(400).send("Faculty is required");
    }
    if (!department || !String(department).trim()) {
      return res.status(400).send("Department is required");
    }

    const userExists = await User.findOne({ $or: [{ email }, { username }] });
    if (userExists) {
      return res.status(400).send("User already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      username, name, studentId, email, phone, university,
      faculty: String(faculty).trim(),
      department: String(department).trim(),
      profilePicture: String(profilePicture).trim(),
      password: hashedPassword,
      isApproved: false,
    });

    await newUser.save();
    res.send("Registration submitted! Your account is pending admin approval.");
  } catch (error) {
    res.status(500).send(error.message);
  }
};

export const loginUser = async (req, res) => {
  try {
    const { identity, password } = req.body;

    const foundUser = await User.findOne({
      $or: [{ email: identity }, { username: identity }],
    });

    if (!foundUser) {
      return res.status(404).send("User not found");
    }

    const validPassword = await bcrypt.compare(password, foundUser.password);
    if (!validPassword) {
      return res.status(400).send("Invalid password");
    }

    if (!foundUser.isApproved) {
      return res.status(403).send(
        "Your account is pending admin approval. Please wait for verification."
      );
    }

    const token = jwt.sign(
      { id: foundUser._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      token,
      user: {
        id: foundUser._id.toString(),
        username: foundUser.username,
        name: foundUser.name,
        studentId: foundUser.studentId,
        email: foundUser.email,
        phone: foundUser.phone,
        university: foundUser.university,
        faculty: foundUser.faculty || "",
        department: foundUser.department || "",
        profilePicture: foundUser.profilePicture || "",
      },
    });
  } catch (error) {
    res.status(500).send(error.message);
  }
};
