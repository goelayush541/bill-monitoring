const cron = require('node-cron');
const Bill = require('../models/Bill');
const User = require('../models/User');
const { sendBillReminder, sendOverdueBillAlert } = require('./emailService');

// Check if email is properly configured
const isEmailConfigured = () => {
  return process.env.EMAIL_USER && 
         process.env.EMAIL_PASS && 
         process.env.EMAIL_USER !== 'your_email@gmail.com' && 
         process.env.EMAIL_PASS !== 'your_app_password';
};

// Check for bills due in the next 3 days and send reminders
const scheduleBillReminders = () => {
  // Run every day at 9 AM
  cron.schedule('0 9 * * *', async () => {
    try {
      console.log('Running bill reminder scheduler...');
      
      if (!isEmailConfigured()) {
        console.log('Email not configured - skipping reminders');
        return;
      }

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
          const result = await sendBillReminder(bill.user, bill);
          
          if (result.success) {
            // Add to reminders history
            bill.reminders.push({
              sentDate: new Date(),
              method: 'email',
              status: 'sent'
            });
            
            await bill.save();
            console.log(`Reminder sent for ${bill.name} to ${bill.user.email}`);
          } else {
            console.log(`Failed to send reminder for ${bill.name}: ${result.error}`);
          }
        }
      }
    } catch (error) {
      console.error('Error in bill reminder scheduler:', error.message);
    }
  });
};

// Check for overdue bills and send alerts
const scheduleOverdueAlerts = () => {
  // Run every day at 10 AM
  cron.schedule('0 10 * * *', async () => {
    try {
      console.log('Running overdue bill scheduler...');
      
      if (!isEmailConfigured()) {
        console.log('Email not configured - skipping overdue alerts');
        return;
      }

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
          const result = await sendOverdueBillAlert(bill.user, bill);
          
          if (result.success) {
            // Add to reminders history
            bill.reminders.push({
              sentDate: new Date(),
              method: 'email',
              status: 'sent'
            });
            
            await bill.save();
            console.log(`Overdue alert sent for ${bill.name} to ${bill.user.email}`);
          } else {
            console.log(`Failed to send overdue alert for ${bill.name}: ${result.error}`);
          }
        }
      }
    } catch (error) {
      console.error('Error in overdue alert scheduler:', error.message);
    }
  });
};

module.exports = {
  scheduleBillReminders,
  scheduleOverdueAlerts
};