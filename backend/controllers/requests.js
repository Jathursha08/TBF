import Request from "../models/Request.js";
import Trip from "../models/Trip.js";
import User from "../models/User.js";

export const createRequest = async (req, res) => {
  try {
    const requester = await User.findById(req.user.id);
    const trip = await Trip.findById(req.body.tripId);
    if (!requester || !trip) return res.status(404).send("Trip or user not found");
    if (trip.ownerUniversity !== requester.university) {
      return res.status(403).send("You can only request buddies from your university");
    }

    const request = new Request({
      ...req.body,
      requesterId: String(req.user.id),
    });

    await request.save();
    res.send("Request sent");
  } catch (error) {
    res.status(500).send(error.message);
  }
};

export const getRequests = async (req, res) => {
  try {
    const userId = req.user.id.toString();
    const ownerTrips = await Trip.find({ ownerId: userId });
    const ownedTripIds = ownerTrips.map((t) => t._id.toString());

    const requests = await Request.find({
      $or: [{ requesterId: userId }, { tripId: { $in: ownedTripIds } }],
    });

    const enriched = await Promise.all(
      requests.map(async (r) => {
        const plain = r.toObject ? r.toObject() : { ...r };
        const requester = await User.findById(plain.requesterId);
        const trip = await Trip.findById(plain.tripId);
        const tripOwner = trip ? await User.findById(trip.ownerId) : null;
        return {
          ...plain,
          requesterName: requester?.name || "",
          requesterProfilePicture: requester?.profilePicture || "",
          tripOwnerName: tripOwner?.name || "",
          tripOwnerProfilePicture: tripOwner?.profilePicture || "",
          tripOwnerId: trip ? String(trip.ownerId) : "",
          tripTravelDate: trip?.travelDate || "",
          tripFrom: trip?.from || "",
          tripTo: trip?.to || "",
        };
      }),
    );

    res.send(enriched);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

export const updateRequest = async (req, res) => {
  try {
    const existing = await Request.findById(req.params.id);
    if (!existing) return res.status(404).send("Request not found");

    const trip = await Trip.findById(existing.tripId);
    if (!trip) return res.status(404).send("Trip not found");
    if (String(trip.ownerId) !== String(req.user.id)) {
      return res.status(403).send("Only the trip owner can update this request");
    }

    const updated = await Request.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

// PATCH /requests/:id/mark-seen — requester marks accepted notification as seen
export const markAcceptedSeen = async (req, res) => {
  try {
    const existing = await Request.findById(req.params.id);
    if (!existing) return res.status(404).send("Request not found");
    if (String(existing.requesterId) !== String(req.user.id)) {
      return res.status(403).send("Forbidden");
    }
    existing.acceptedSeenByRequester = true;
    await existing.save();
    res.json({ ok: true });
  } catch (error) {
    res.status(500).send(error.message);
  }
};
