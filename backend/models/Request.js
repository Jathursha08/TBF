import mongoose from "mongoose";

const requestSchema = mongoose.Schema({
  tripId: String,
  requesterId: String,
  status: { type: String, default: "Pending" },
  // track if trip owner has seen the "Accepted" notification
  acceptedSeenByRequester: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const Request = mongoose.model("Request", requestSchema);
export default Request;
