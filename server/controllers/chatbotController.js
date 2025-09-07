const Bill = require('../models/Bill');
const { processMessage } = require('../utils/chatbotProcessor');
const { sendEmail } = require('../utils/emailService');

// Process chatbot message
exports.processChatbotMessage = async (req, res, next) => {
  try {
    const { message } = req.body;
    const userId = req.user.id;

    const response = await processMessage(message, userId);
    
    res.json({
      success: true,
      response
    });
  } catch (error) {
    next(error);
  }
};

// Send reminder via chatbot
exports.sendChatbotReminder = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    // Get upcoming bills
    const upcomingBills = await Bill.find({
      user: userId,
      isPaid: false,
      dueDate: { 
        $lte: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // Due in next 3 days
        $gte: new Date() 
      }
    });

    let message = "Here are your upcoming bills:\n\n";
    
    if (upcomingBills.length === 0) {
      message = "You don't have any upcoming bills!";
    } else {
      upcomingBills.forEach(bill => {
        const dueDate = new Date(bill.dueDate).toLocaleDateString();
        message += `• ${bill.name}: $${bill.amount} due on ${dueDate}\n`;
      });
      
      message += "\nWould you like me to send email reminders for these bills?";
    }

    res.json({
      success: true,
      message
    });
  } catch (error) {
    next(error);
  }
};

// Send email reminders
exports.sendEmailReminders = async (req, res, next) => {
  try {
    const userId = req.user.id;
    
    // Get upcoming bills
    const upcomingBills = await Bill.find({
      user: userId,
      isPaid: false,
      dueDate: { 
        $lte: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // Due in next 3 days
        $gte: new Date() 
      }
    });

    const user = req.user;
    let emailContent = `<h2>Bill Payment Reminders</h2>
    <p>Hello ${user.name},</p>
    <p>Here are your upcoming bills that need attention:</p>
    <ul>`;
    
    if (upcomingBills.length > 0) {
      upcomingBills.forEach(bill => {
        const dueDate = new Date(bill.dueDate).toLocaleDateString();
        emailContent += `<li><strong>${bill.name}</strong>: $${bill.amount} due on ${dueDate}</li>`;
      });
      
      emailContent += `</ul>
      <p>Please make sure to pay these bills on time to avoid any late fees.</p>
      <p>Best regards,<br>Bill Reminder Team</p>`;
      
      // Send email
      await sendEmail({
        to: user.email,
        subject: 'Upcoming Bill Reminders',
        html: emailContent
      });
      
      // Update reminder history for each bill
      for (const bill of upcomingBills) {
        bill.reminders.push({
          sentDate: new Date(),
          method: 'email',
          status: 'sent'
        });
        await bill.save();
      }
      
      res.json({
        success: true,
        message: `Email reminders sent for ${upcomingBills.length} bills`
      });
    } else {
      res.json({
        success: true,
        message: 'No upcoming bills to remind about'
      });
    }
  } catch (error) {
    next(error);
  }
};