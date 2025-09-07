const Bill = require('../models/Bill');

// Process chatbot messages and generate responses
exports.processMessage = async (message, userId) => {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
    return "Hello! I'm your bill reminder assistant. How can I help you today?";
  }
  
  if (lowerMessage.includes('help')) {
    return "I can help you with:\n- Viewing your upcoming bills\n- Sending reminder notifications\n- Answering questions about your payments\n\nTry asking about your 'bills' or 'reminders'!";
  }
  
  if (lowerMessage.includes('bill') || lowerMessage.includes('due') || lowerMessage.includes('payment')) {
    return await getBillsResponse(userId);
  }
  
  if (lowerMessage.includes('remind') || lowerMessage.includes('notification') || lowerMessage.includes('alert')) {
    return "I can send you reminders for your upcoming bills. Would you like me to send email reminders now?";
  }
  
  if (lowerMessage.includes('thank')) {
    return "You're welcome! Is there anything else I can help you with?";
  }
  
  return "I'm not sure how to help with that. Try asking about your bills or reminders. Type 'help' for more options.";
};

// Generate response about user's bills
const getBillsResponse = async (userId) => {
  try {
    const unpaidBills = await Bill.find({ 
      user: userId, 
      isPaid: false 
    }).sort({ dueDate: 1 });
    
    if (unpaidBills.length === 0) {
      return "You don't have any unpaid bills. Great job staying on top of your payments!";
    }
    
    let response = `You have ${unpaidBills.length} unpaid bill(s):\n`;
    
    unpaidBills.forEach(bill => {
      const dueDate = new Date(bill.dueDate).toLocaleDateString();
      const status = new Date(bill.dueDate) < new Date() ? 'OVERDUE' : 'Due';
      response += `\n• ${bill.name}: $${bill.amount} (${status} on ${dueDate})`;
    });
    
    response += "\n\nWould you like me to send reminders for these bills?";
    
    return response;
  } catch (error) {
    console.error('Error fetching bills for chatbot:', error);
    return "Sorry, I'm having trouble accessing your bill information right now. Please try again later.";
  }
};