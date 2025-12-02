import express from 'express';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import nodemailer from 'nodemailer';
import { validateRegisterPassenger } from '../middleware/validate.js';

const router = express.Router();

// (Transporter and /register route are unchanged)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});
router.post('/register', async (req, res) => {
  const { name, mobileNumber } = req.body;
  
  // Validate inputs
  if (!name || !mobileNumber) {
    return res.status(400).json({ message: 'Name and mobile number are required.' });
  }
  
  // Validate mobile number format (10 digits)
  if (!/^[0-9]{10}$/.test(mobileNumber)) {
    return res.status(400).json({ message: 'Mobile number must be 10 digits.' });
  }

  try {
    // Check if user exists
    let user = await User.findOne({ mobileNumber });
    
    if (!user) {
      // Create new user
      user = new User({ 
        name, 
        mobileNumber, 
        role: 'Passenger' 
      });
    } else {
      // Update name if user exists
      user.name = name;
    }
    
    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    
    await user.save();
    
    console.log(`OTP for ${mobileNumber}: ${otp}`);
    
    res.status(200).json({ 
      message: 'OTP sent successfully. Check server logs for OTP.',
      mobileNumber: mobileNumber
    });
  } catch (error) {
    console.error("Error in passenger registration:", error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// (/register-passenger route is unchanged)
const otpRateLimit = new Map();
const OTP_LIMIT = 5;
const OTP_WINDOW_MS = 60 * 60 * 1000;
const lastOtpMap = new Map();
router.post('/register-passenger', validateRegisterPassenger, async (req, res) => {
  const { name, email } = req.body;
  if (!name || !email) {
    return res.status(400).json({ message: 'Name and email are required.' });
  }
  const key = email.toLowerCase();
  const entry = otpRateLimit.get(key) || { count: 0, firstRequestAt: Date.now() };
  const now = Date.now();
  if (now - entry.firstRequestAt > OTP_WINDOW_MS) {
    entry.count = 0;
    entry.firstRequestAt = now;
  }
  if (entry.count >= OTP_LIMIT) {
    return res.status(429).json({ message: 'Too many OTP requests. Please try again later.' });
  }
  entry.count += 1;
  otpRateLimit.set(key, entry);
  try {
    let user = await User.findOne({ email });
    if (!user) {
      user = new User({ name, email, role: 'Passenger' });
    } else {
      user.name = name;
    }
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpires = Date.now() + 10 * 60 * 1000; // 10 mins
    try { lastOtpMap.set(email.toLowerCase(), otp); } catch {}
    await user.save();
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'RailShield OTP Verification',
        text: `Your OTP is ${otp}. It expires in 10 minutes.`,
      };
      try {
        await transporter.sendMail(mailOptions);
        res.status(200).json({ message: 'OTP sent successfully to your email.' });
      } catch (sendErr) {
        console.error('Failed to send OTP email, falling back to dev logging:', sendErr);
        console.log(`DEV OTP for ${email}: ${otp}`);
        res.status(200).json({ message: 'OTP generated (dev mode, email send failed), check server logs.' });
      }
    } else {
      console.log(`DEV OTP for ${email}: ${otp}`);
      res.status(200).json({ message: 'OTP generated (dev mode), check server logs.' });
    }
  } catch (error) {
    console.error('Error in passenger registration:', error);
    res.status(500).json({ message: 'Server error' });
  }
});


// --- OTP VERIFICATION ENDPOINT ---
router.post('/verify-otp', async (req, res) => {
  const { mobileNumber, otp } = req.body;
  
  if (!mobileNumber || !otp) {
    return res.status(400).json({ message: 'Mobile number and OTP are required.' });
  }

  try {
    // Find user with valid OTP
    const user = await User.findOne({
      mobileNumber: mobileNumber,
      otp: otp,
      otpExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired OTP. Please try again.' });
    }

    // Clear OTP after successful verification
    user.otp = undefined;
    user.otpExpires = undefined;

    // Create JWT tokens
    const payload = { 
      id: user._id, 
      name: user.name, 
      role: user.role,
      mobileNumber: user.mobileNumber
    };

    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '15m' });
    const refreshToken = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '30d' });

    // Save refresh token
    user.refreshToken = refreshToken;
    await user.save();

    // Set refresh token in httpOnly cookie
    res.cookie('token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000
    });

    // Return success response
    res.status(200).json({
      message: 'Login successful!',
      accessToken: accessToken,
      user: { 
        id: user._id, 
        name: user.name, 
        role: user.role,
        mobileNumber: user.mobileNumber
      }
    });
  } catch (error) {
    console.error("Error in OTP verification:", error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// --- ADMIN LOGIN ENDPOINT ---
router.post('/admin-login', async (req, res) => {
  const { adminEmail, adminPassword } = req.body;
  
  if (!adminEmail || !adminPassword) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }
  
  try {
    const user = await User.findOne({ email: adminEmail });
    
    if (!user || !(await user.comparePassword(adminPassword))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    
    if (user.role !== 'Admin') {
      return res.status(403).json({ message: 'Access Denied. Not an admin.' });
    }

    // Create JWT tokens
    const payload = { 
      id: user._id, 
      name: user.name, 
      role: user.role,
      email: user.email
    };
    const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '15m' });
    const refreshToken = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '30d' });
    
    // Save refresh token
    user.refreshToken = refreshToken;
    await user.save();

    // Set refresh token in httpOnly cookie
    res.cookie('token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });

    // Return success response
    res.status(200).json({
      message: 'Admin login successful!',
      accessToken: accessToken,
      user: { id: user._id, name: user.name, role: user.role, email: user.email }
    });

  } catch (error) {
    console.error('Error in admin login:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// --- REFRESH TOKEN ENDPOINT ---
router.post('/refresh-token', async (req, res) => {
  try {
    const token = req.cookies && req.cookies.token;
    if (!token) return res.status(401).json({ message: 'No refresh token' });
    
    let payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }
    
    const user = await User.findById(payload.id);
    if (!user) return res.status(401).json({ message: 'Invalid refresh token' });

    // Check if refresh token matches
    if (user.refreshToken !== token) {
      user.refreshToken = undefined;
      await user.save();
      res.clearCookie('token');
      return res.status(401).json({ message: 'Refresh token reuse detected. Please login again.' });
    }

    // Generate new tokens
    const newRefresh = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '30d' });
    user.refreshToken = newRefresh;
    await user.save();
    
    res.cookie('token', newRefresh, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000
    });

    const newAccess = jwt.sign({ 
      id: user._id, 
      name: user.name, 
      role: user.role 
    }, process.env.JWT_SECRET, { expiresIn: '15m' });
    
    res.json({ accessToken: newAccess });
  } catch (error) {
    console.error('Error in refresh-token:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// LOGOUT ENDPOINT
router.post('/logout', async (req, res) => {
  try {
    const token = req.cookies && req.cookies.token;
    if (!token) return res.status(204).send();
    let payload;
    try { payload = jwt.verify(token, process.env.JWT_SECRET); } catch (err) { }
    if (payload) {
      const user = await User.findById(payload.id);
      if (user) {
        user.refreshToken = undefined;
        await user.save();
      }
    }
    res.clearCookie('token');
    res.status(200).json({ message: 'Logged out' });
  } catch (error) {
    console.error('Error in logout:', error);
    res.status(500).json({ message: 'Server error' });
  }
});
router.get('/dev-otp', (req, res) => {
  if (process.env.NODE_ENV === 'production') return res.status(404).send();
  const { email } = req.query;
  if (!email) return res.status(400).json({ message: 'email query required' });
  const otp = lastOtpMap.get(String(email).toLowerCase()) || null;
  res.json({ email, otp });
});

export default router;