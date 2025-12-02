import express from 'express';
import mongoose from 'mongoose';
import EmergencyReport from "../models/EmergencyReport.js";
import { verifyToken, requireRole } from '../middleware/authMiddleware.js';
import { validateReport, validateUpdateStatus } from '../middleware/validate.js';

const router = express.Router();

// @route   POST /api/reports
router.post('/', verifyToken, validateReport, async (req, res) => {
  try {
    const passengerIdRaw = req.user?.id || req.user?._id;
    // FIX APPLIED HERE: Use Mongoose's built-in static method to create ObjectId
    const passengerId = passengerIdRaw ? mongoose.Types.ObjectId.createFromHexString(passengerIdRaw) : null;

    const newReport = new EmergencyReport({
      emergencyType: req.body.emergencyType,
      location: req.body.location,
      trainDetails: req.body.trainDetails,
      description: req.body.description,
      passengerDetails: req.body.passengerDetails,
      passengerId: passengerId
    });
    const savedReport = await newReport.save();
    res.status(201).json(savedReport);
  } catch (error) {
    console.error("Backend Error on Create:", error); 
    res.status(400).json({ message: 'Failed to create report', error: error.message });
  }
});

// @route   GET /api/reports (Admin-only route to see ALL reports)
router.get('/', verifyToken, requireRole('Admin'), async (req, res) => {
  try {
    const reports = await EmergencyReport.find().sort({ timestamp: -1 });
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/reports/my-reports (For passengers to see THEIR reports)
router.get('/my-reports', verifyToken, async (req, res) => {
  try {
    const userIdRaw = req.user?.id || req.user?._id;
    // FIX APPLIED HERE: Use Mongoose's method to correctly convert to ObjectId
    const userId = userIdRaw ? mongoose.Types.ObjectId.createFromHexString(userIdRaw) : null;
    
    console.log('my-reports requested for user id:', userId);
    const reports = await EmergencyReport.find({ passengerId: userId })
      .sort({ timestamp: -1 });
    
    console.log('reports found for user:', reports.length);
    res.json(reports);
  } catch (error) {
    console.error("Error fetching user's reports:", error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/reports/:id
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const report = await EmergencyReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }
    res.json(report);
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @route   PUT /api/reports/:id (Admin-only route)
router.put('/:id', verifyToken, requireRole('Admin'), validateUpdateStatus, async (req, res) => {
  try {
    const { status } = req.body;
    const updatedReport = await EmergencyReport.findByIdAndUpdate(
      req.params.id,
      { status: status },
      { new: true }
    );
    if (!updatedReport) {
      return res.status(404).json({ message: 'Report not found' });
    }
    res.json(updatedReport);
  } catch (error) {
    console.error("Backend Error on Update:", error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});

// @route   POST /api/reports/sos
// @desc    Handle SOS emergency alerts
router.post('/sos', verifyToken, async (req, res) => {
  try {
    // Log the incoming request for debugging
    console.log('SOS Request Body:', req.body);
    console.log('User from token:', req.user);

    const { location, passengerDetails } = req.body;

    if (!location || !passengerDetails) {
      return res.status(400).json({
        message: 'Location and passenger details are required'
      });
    }

    const passengerIdRaw = req.user?.id || req.user?._id;
    // FIX APPLIED HERE: Use Mongoose's method to correctly convert to ObjectId
    const passengerId = passengerIdRaw ? mongoose.Types.ObjectId.createFromHexString(passengerIdRaw) : null;


    const newReport = new EmergencyReport({
      emergencyType: 'SOS Emergency',
      location: location,
      passengerId: passengerId,
      passengerDetails: passengerDetails,
      description: 'Emergency SOS Alert',
      status: 'Pending',
      // Providing default values for required fields
      trainDetails: {
        pnr: 'SOS-EMERGENCY',
        trainNumber: 'EMERGENCY',
        coach: 'EMERGENCY'
      }
    });

    const savedReport = await newReport.save();
    console.log('SOS Report saved:', savedReport);
    res.status(201).json(savedReport);
  } catch (error) {
    console.error('Error creating SOS report:', error);
    res.status(500).json({
      message: 'Failed to create SOS report',
      error: error.message
    });
  }
});

export default router;