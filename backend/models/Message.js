import mongoose from "mongoose";

const messageSchema = mongoose.Schema({
  requestId: { type: String, required: true },
  senderId: { type: String, required: true },
  senderName: { type: String, default: "" },
  text: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  readBy: { type: [String], default: [] },
});

const Message = mongoose.model("Message", messageSchema);
export default Message;
