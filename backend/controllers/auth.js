import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import User from "../models/User.js";

export const registerUser = async (req, res) => {
  try {
    const {
      username,
      name,
      studentId,
      email,
      phone,
      university,
      faculty,
      department,
      profilePicture,
      password,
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
      username,
      name,
      studentId,
      email,
      phone,
      university,
      faculty: String(faculty).trim(),
      department: String(department).trim(),
      profilePicture: String(profilePicture).trim(),
      password: hashedPassword,
    });

    await newUser.save();

    res.send("User registered successfully");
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

    const token = jwt.sign(
      { id: foundUser._id.toString() },
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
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
