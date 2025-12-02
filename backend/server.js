import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import reportRoutes from './routes/reportRoutes.js';
import authRoutes from './routes/authRoutes.js';
import cookieParser from 'cookie-parser';
import errorHandler from './middleware/errorHandler.js';
dotenv.config();


const app = express();
const PORT = process.env.PORT || 5000;

// Accept CORS from multiple localhost ports (for development)
const corsOptions = {
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // Allow localhost on any port during development
    if (process.env.NODE_ENV !== 'production') {
      if (origin.includes('localhost') || origin.includes('127.0.0.1')) {
        return callback(null, true);
      }
    }
    
    // In production, use the configured URL
    const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';
    if (origin === allowedOrigin) {
      return callback(null, true);
    }
    
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
};

app.use(express.json());
app.use(cookieParser());
app.use(cors(corsOptions));

const connectDB = async () => {
  try {
    if (process.env.MONGO_URI) {
      await mongoose.connect(process.env.MONGO_URI);
      console.log('MongoDB Connected successfully.');
    }
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    if (process.env.NODE_ENV === 'test') {
      // do not exit in test
      return;
    }
    process.exit(1);
  }
};

// Connect DB only when not in test environment to avoid test interference
if (process.env.NODE_ENV !== 'test') {
  connectDB();
}

app.get('/', (req, res) => {
  res.send('Welcome to the RailShield API! The server is running.');
});

// Register auth routes
app.use('/api/auth', authRoutes);
app.use('/api/reports', reportRoutes);

// Error handler (last middleware)
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Server is running successfully on http://localhost:${PORT}`);
  });
}

export default app;



