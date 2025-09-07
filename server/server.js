const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Load env vars FIRST - this is the most important fix
const dotenv = require('dotenv');
dotenv.config({ path: './.env' }); // Explicitly specify the path

const connectDB = require('./config/database');
const { scheduleBillReminders, scheduleOverdueAlerts } = require('./utils/reminderScheduler');
const { verifyEmailConnection } = require('./utils/emailService');

// Route files
const authRoutes = require('./routes/auth');
const billRoutes = require('./routes/bills');
const chatbotRoutes = require('./routes/chatbot');

// Create Express app
const app = express();

// Debug: Check if env vars are loaded
console.log('Environment check:');
console.log('EMAIL_USER exists:', !!process.env.EMAIL_USER);
console.log('EMAIL_PASS exists:', !!process.env.EMAIL_PASS);
console.log('MONGODB_URI exists:', !!process.env.MONGODB_URI);

// Middleware
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://yourdomain.com'] 
    : ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));
app.use(express.json());

// Test route
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    emailConfigured: !!(process.env.EMAIL_USER && process.env.EMAIL_PASS)
  });
});

// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/bills', billRoutes);
app.use('/api/chatbot', chatbotRoutes);

// Error handling middleware
const errorHandler = require('./middleware/error');
app.use(errorHandler);

// Connect to MongoDB and start server
const startServer = async () => {
  try {
    // Connect to database
    await connectDB();
    
    // Verify email connection only if credentials exist
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      const emailConnected = await verifyEmailConnection();
      if (!emailConnected) {
        console.warn('Email service not configured properly. Email reminders will not work.');
      }
    } else {
      console.warn('Email credentials not found. Email reminders disabled.');
    }
    
    // Start reminder schedulers
    scheduleBillReminders();
    scheduleOverdueAlerts();
    
    // Start server
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log('Unhandled Rejection at:', promise, 'reason:', err);
  process.exit(1);
});

// Start the server
startServer();