const nodemailer = require('nodemailer');

// Create transporter with proper configuration
const createTransporter = () => {
  // For Gmail with OAuth2 (recommended)
  if (process.env.EMAIL_SERVICE === 'gmail') {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
  }
  
  // For other services or SMTP
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
};

const transporter = createTransporter();

// Send email
exports.sendEmail = async (mailOptions) => {
  try {
    // Check if email credentials are configured
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || 
        process.env.EMAIL_USER === 'your_email@gmail.com' || 
        process.env.EMAIL_PASS === 'your_app_password') {
      console.log('Email not configured - skipping send');
      return { success: false, error: 'Email not configured' };
    }

    const options = {
      from: process.env.EMAIL_FROM || `"Bill Reminder" <${process.env.EMAIL_USER}>`,
      ...mailOptions
    };

    const info = await transporter.sendMail(options);
    console.log('Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending email:', error.message);
    return { success: false, error: error.message };
  }
};

// Send bill reminder email
exports.sendBillReminder = async (user, bill) => {
  const dueDate = new Date(bill.dueDate).toLocaleDateString();
  
  const mailOptions = {
    to: user.email,
    subject: `Reminder: ${bill.name} Bill Due Soon`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #1976d2;">Bill Payment Reminder</h2>
        <p>Hello ${user.name},</p>
        <p>This is a friendly reminder that your <strong>${bill.name}</strong> bill of <strong>$${bill.amount}</strong> is due on <strong>${dueDate}</strong>.</p>
        <p>Please make sure to pay your bill on time to avoid any late fees.</p>
        <br>
        <p>Best regards,<br>Bill Reminder Team</p>
      </div>
    `
  };

  return await this.sendEmail(mailOptions);
};

// Send overdue bill email
exports.sendOverdueBillAlert = async (user, bill) => {
  const dueDate = new Date(bill.dueDate).toLocaleDateString();
  
  const mailOptions = {
    to: user.email,
    subject: `URGENT: ${bill.name} Bill Overdue`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #d32f2f;">Overdue Bill Alert</h2>
        <p>Hello ${user.name},</p>
        <p>Your <strong>${bill.name}</strong> bill of <strong>$${bill.amount}</strong> was due on <strong>${dueDate}</strong> and is now overdue.</p>
        <p>Please pay this bill as soon as possible to avoid any additional fees or service interruptions.</p>
        <br>
        <p>Best regards,<br>Bill Reminder Team</p>
      </div>
    `
  };

  return await this.sendEmail(mailOptions);
};

// Test email connection
exports.verifyEmailConnection = async () => {
  try {
    // Check if email is configured
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || 
        process.env.EMAIL_USER === 'your_email@gmail.com' || 
        process.env.EMAIL_PASS === 'your_app_password') {
      console.log('Email not configured - skipping verification');
      return false;
    }

    await transporter.verify();
    console.log('Email server connection verified');
    return true;
  } catch (error) {
    console.error('Email server connection failed:', error.message);
    return false;
  }
};