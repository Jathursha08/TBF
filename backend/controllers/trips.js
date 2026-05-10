import Trip from "../models/Trip.js";
import User from "../models/User.js";

const parseOptionalInt = (val, { min = 0, max = 50 } = {}) => {
  if (val === "" || val == null) return null;
  const n = Number(String(val).trim());
  if (Number.isNaN(n) || n < min || n > max) return NaN;
  return n;
};

const parseOptionalMoney = (val) => {
  if (val === "" || val == null) return null;
  const n = Number(String(val).trim());
  if (Number.isNaN(n) || n < 0) return NaN;
  return n;
};

export const createTrip = async (req, res) => {
  try {
    const owner = await User.findById(req.user.id);
    if (!owner) return res.status(404).send("User not found");

    const seatsAvailable = parseOptionalInt(req.body.seatsAvailable, { min: 1, max: 50 });
    if (Number.isNaN(seatsAvailable)) {
      return res.status(400).send("If provided, seats offered must be between 1 and 50");
    }

    const costPerPerson = parseOptionalMoney(req.body.costPerPerson);
    if (Number.isNaN(costPerPerson)) {
      return res.status(400).send("If provided, cost per person cannot be negative");
    }

    let seatsBooked = Number(req.body.seatsBooked) || 0;
    if (seatsBooked < 0) seatsBooked = 0;
    const cap = seatsAvailable != null ? seatsAvailable : 0;
    if (cap === 0 && seatsBooked > 0) {
      return res.status(400).send("Add seats offered before recording booked seats");
    }
    if (seatsBooked > cap) {
      return res.status(400).send("Booked seats cannot exceed seats offered");
    }

    let totalPaymentAmount = Number(req.body.totalPaymentAmount) || 0;
    if (seatsBooked > 0) {
      if (Number.isNaN(totalPaymentAmount) || totalPaymentAmount < 0) {
        return res.status(400).send("Total payment amount is required when seats are booked");
      }
    } else {
      totalPaymentAmount = 0;
    }

    const trip = new Trip({
      ...req.body,
      seatsAvailable,
      costPerPerson,
      seatsBooked,
      totalPaymentAmount,
      ownerId: owner._id.toString(),
      ownerName: owner.name,
      ownerProfilePicture: owner.profilePicture || "",
      ownerUniversity: owner.university,
    });

    await trip.save();

    res.send("Trip created successfully");
  } catch (error) {
    res.status(500).send(error.message);
  }
};

export const getTrips = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).send("User not found");

    const trips = await Trip.find({ ownerUniversity: user.university });

    res.send(trips);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

export const getTrip = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).send("User not found");

    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).send("Trip not found");
    if (trip.ownerUniversity !== user.university) {
      return res.status(403).send("You can only view trips from your university");
    }

    res.send(trip);
  } catch (error) {
    res.status(500).send(error.message);
  }
};

export const updateTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).send("Trip not found");
    if (String(trip.ownerId) !== String(req.user.id)) return res.status(403).send("Forbidden");

    await Trip.findByIdAndUpdate(req.params.id, req.body);

    res.send("Trip updated");
  } catch (error) {
    res.status(500).send(error.message);
  }
};

export const deleteTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) return res.status(404).send("Trip not found");
    if (String(trip.ownerId) !== String(req.user.id)) return res.status(403).send("Forbidden");

    await Trip.findByIdAndDelete(req.params.id);

    res.send("Trip deleted");
  } catch (error) {
    res.status(500).send(error.message);
  }
};
