import mongoose from "mongoose";

const ratingSchema = new mongoose.Schema({
  fromUserId: { type: String, required: true },
  fromUserName: { type: String, default: "" },
  score: { type: Number, min: 1, max: 5, required: true },
  comment: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

const userSchema = mongoose.Schema({
  username: { type: String, required: true, trim: true },
  name: { type: String, required: true },
  studentId: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  university: { type: String, required: true, trim: true },
  faculty: { type: String, required: true, trim: true },
  department: { type: String, required: true, trim: true },
  yearOfStudy: { type: String, default: "" },
  gender: { type: String, default: "" },
  languages: { type: [String], default: [] },
  profilePicture: { type: String, required: true },
  password: { type: String, required: true },
  ratings: { type: [ratingSchema], default: [] },
  isApproved: { type: Boolean, default: false },
});

const User = mongoose.model("User", userSchema);
export default User;
