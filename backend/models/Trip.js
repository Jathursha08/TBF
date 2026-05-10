import mongoose from "mongoose";

const tripSchema = mongoose.Schema({
  ownerId: {
    type: String,
    required: true,
  },

  ownerName: {
    type: String,
    required: true,
  },

  ownerProfilePicture: {
    type: String,
    default: "",
  },

  ownerUniversity: {
    type: String,
    required: true,
  },

  from: {
    type: String,
    required: true,
  },

  to: {
    type: String,
    required: true,
  },

  travelDate: {
    type: String,
    required: true,
  },

  vehicleType: {
    type: String,
    required: true,
  },

  seatsAvailable: {
    type: Number,
    required: false,
    default: null,
  },

  costPerPerson: {
    type: Number,
    required: false,
    default: null,
  },

  seatsBooked: {
    type: Number,
    default: 0,
  },

  totalPaymentAmount: {
    type: Number,
    default: 0,
  },

  status: {
    type: String,
    default: "Open",
  },
});

const Trip = mongoose.model("Trip", tripSchema);

export default Trip;
