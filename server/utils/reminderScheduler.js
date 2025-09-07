const cron = require('node-cron');
const Bill = require('../models/Bill');
const User = require('../models/User');
const { sendBillReminder, sendOverdueBillAlert } = require('./emailService');

// Check for bills due in the next 3 days and send reminders
const scheduleBillReminders = () => {
  // Run every day at 9 AM
  cron.schedule('0 9 * * *', async () => {
    try {
      console.log('Running bill reminder scheduler...');
      
      const threeDaysFromNow = new Date();
      threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
      
      const bills = await Bill.find({
        isPaid: false,
        dueDate: { 
          $lte: threeDaysFromNow,
          $gte: new Date() 
        }
      }).populate('user');
      
      for (const bill of bills) {
        // Check if reminder was already sent today
        const today = new Date().toDateString();
        const alreadyReminded = bill.reminders.some(
          reminder => reminder.sentDate.toDateString() === today && reminder.method === 'email'
        );
        
        if (!alreadyReminded) {
          // Send email reminder
          await sendBillReminder(bill.user, bill);
          
          // Add to reminders history
          bill.reminders.push({
            sentDate: new Date(),
            method: 'email',
            status: 'sent'
          });
          
          await bill.save();
          console.log(`Reminder sent for ${bill.name} to ${bill.user.email}`);
        }
      }
    } catch (error) {
      console.error('Error in bill reminder scheduler:', error);
    }
  });
};

// Check for overdue bills and send alerts
const scheduleOverdueAlerts = () => {
  // Run every day at 10 AM
  cron.schedule('0 10 * * *', async () => {
    try {
      console.log('Running overdue bill scheduler...');
      
      const today = new Date();
      
      const bills = await Bill.find({
        isPaid: false,
        dueDate: { $lt: today }
      }).populate('user');
      
      for (const bill of bills) {
        // Check if alert was already sent today
        const todayStr = new Date().toDateString();
        const alreadyAlerted = bill.reminders.some(
          reminder => reminder.sentDate.toDateString() === todayStr && reminder.method === 'email'
        );
        
        if (!alreadyAlerted) {
          // Send overdue alert
          await sendOverdueBillAlert(bill.user, bill);
          
          // Add to reminders history
          bill.reminders.push({
            sentDate: new Date(),
            method: 'email',
            status: 'sent'
          });
          
          await bill.save();
          console.log(`Overdue alert sent for ${bill.name} to ${bill.user.email}`);
        }
      }
    } catch (error) {
      console.error('Error in overdue alert scheduler:', error);
    }
  });
};

module.exports = {
  scheduleBillReminders,
  scheduleOverdueAlerts
};