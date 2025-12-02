import mongoose from 'mongoose';

const emergencyReportSchema = new mongoose.Schema({
  // --- THIS IS THE CRITICAL FIX ---
  // We are adding a field to link this report to a user
  passengerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // This links it to your 'User' model
    required: true,
  },

  passengerDetails: {
    name: { type: String, required: true },
    contactNumber: { type: String, required: true },
  },
  emergencyType: {
    type: String,
    required: true,
  },
  location: {
    latitude: { type: Number },
    longitude: { type: Number }
  },
  trainDetails: {
    pnr: { type: String, required: true },
    trainNumber: { type: String, required: true },
    coach: { type: String, required: true },
  },
  description: { 
    type: String,
  },
  status: {
    type: String,
    required: true,
    default: 'Pending',
    enum: ['Pending', 'In Progress', 'Resolved'] // Added enum for valid statuses
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

const EmergencyReport = mongoose.model('EmergencyReport', emergencyReportSchema);

export default EmergencyReport;