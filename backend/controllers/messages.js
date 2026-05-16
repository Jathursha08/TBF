import Message from "../models/Message.js";
import Request from "../models/Request.js";
import Trip from "../models/Trip.js";
import User from "../models/User.js";

// Helper: check if user is a participant of the request (requester or trip owner)
const isParticipant = async (requestId, userId) => {
  const request = await Request.findById(requestId);
  if (!request) return false;
  if (request.status !== "Accepted") return false;
  if (request.requesterId === userId) return true;
  const trip = await Trip.findById(request.tripId);
  if (!trip) return false;
  return String(trip.ownerId) === String(userId);
};

// GET /messages/:requestId
export const getMessages = async (req, res) => {
  try {
    const userId = req.user.id.toString();
    const allowed = await isParticipant(req.params.requestId, userId);
    if (!allowed) return res.status(403).send("Not authorized to view these messages");

    const messages = await Message.find({ requestId: req.params.requestId }).sort({ createdAt: 1 });

    // Mark messages as read by this user
    await Message.updateMany(
      { requestId: req.params.requestId, readBy: { $ne: userId } },
      { $push: { readBy: userId } }
    );

    res.json(messages);
  } catch (err) {
    res.status(500).send(err.message);
  }
};

// POST /messages/:requestId
export const sendMessage = async (req, res) => {
  try {
    const userId = req.user.id.toString();
    const allowed = await isParticipant(req.params.requestId, userId);
    if (!allowed) return res.status(403).send("Not authorized to send messages here");

    const { text } = req.body;
    if (!text || !String(text).trim()) return res.status(400).send("Message text required");

    const sender = await User.findById(userId);
    const msg = new Message({
      requestId: req.params.requestId,
      senderId: userId,
      senderName: sender?.name || "",
      text: String(text).trim(),
      readBy: [userId],
    });
    await msg.save();
    res.json(msg);
  } catch (err) {
    res.status(500).send(err.message);
  }
};

// GET /messages/unread-senders — returns list of senders with unread messages (with profile pics)
export const getUnreadSenders = async (req, res) => {
  try {
    const userId = req.user.id.toString();

    // Find all accepted requests where I'm involved
    const myTrips = await Trip.find({ ownerId: userId });
    const myTripIds = myTrips.map((t) => t._id.toString());

    const acceptedRequests = await Request.find({
      status: "Accepted",
      $or: [{ requesterId: userId }, { tripId: { $in: myTripIds } }],
    });

    const requestIds = acceptedRequests.map((r) => r._id.toString());

    // Get unread messages not sent by me
    const unreadMessages = await Message.find({
      requestId: { $in: requestIds },
      senderId: { $ne: userId },
      readBy: { $ne: userId },
    }).sort({ createdAt: -1 });

    // Group by sender, get unique senders with latest message info
    const senderMap = new Map();
    for (const msg of unreadMessages) {
      if (!senderMap.has(msg.senderId)) {
        const sender = await User.findById(msg.senderId);
        senderMap.set(msg.senderId, {
          senderId: msg.senderId,
          senderName: msg.senderName || sender?.name || "Buddy",
          senderProfilePicture: sender?.profilePicture || "",
          requestId: msg.requestId,
          latestMessage: msg.text,
          latestAt: msg.createdAt,
          unreadCount: 1,
        });
      } else {
        senderMap.get(msg.senderId).unreadCount += 1;
      }
    }

    res.json({ senders: Array.from(senderMap.values()) });
  } catch (err) {
    res.status(500).send(err.message);
  }
};

// GET /messages/unread-count — returns count of unread messages across all accepted requests
export const getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id.toString();

    // Find all accepted requests where I'm involved
    const myTrips = await Trip.find({ ownerId: userId });
    const myTripIds = myTrips.map((t) => t._id.toString());

    const acceptedRequests = await Request.find({
      status: "Accepted",
      $or: [{ requesterId: userId }, { tripId: { $in: myTripIds } }],
    });

    const requestIds = acceptedRequests.map((r) => r._id.toString());

    const unread = await Message.countDocuments({
      requestId: { $in: requestIds },
      senderId: { $ne: userId },
      readBy: { $ne: userId },
    });

    res.json({ count: unread });
  } catch (err) {
    res.status(500).send(err.message);
  }
};
