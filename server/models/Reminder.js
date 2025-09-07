const mongoose = require('mongoose');

const ReminderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  bill: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bill',
    required: true
  },
  type: {
    type: String,
    enum: ['upcoming', 'overdue', 'chatbot'],
    required: true
  },
  message: {
    type: String,
    required: true
  },
  method: {
    type: String,
    enum: ['email', 'chatbot', 'both'],
    default: 'both'
  },
  status: {
    type: String,
    enum: ['pending', 'sent', 'failed'],
    default: 'pending'
  },
  scheduledDate: {
    type: Date,
    required: true
  },
  sentDate: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Reminder', ReminderSchema);