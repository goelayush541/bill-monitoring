import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Typography,
  TextField,
  IconButton,
  Paper,
  List,
  ListItem,
  ListItemText,
  Avatar,
  Divider,
  Button,
  Chip,
  Fade,
  Collapse,
  Alert // Added missing import
} from '@mui/material';
import { 
  Send as SendIcon, 
  SmartToy as BotIcon, 
  Email as EmailIcon,
  Person as UserIcon 
} from '@mui/icons-material';
import { sendChatbotMessage, getChatbotReminders, sendEmailReminders } from '../services/api';

const ChatBot = ({ user, bills }) => {
  const [messages, setMessages] = useState([
    {
      text: `Hi ${user.name}! I'm your bill reminder assistant. How can I help you today?`,
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showEmailOption, setShowEmailOption] = useState(false);
  const [error, setError] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    // Add user message
    const userMessage = { 
      text: input, 
      sender: 'user',
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setShowEmailOption(false);
    setError('');

    try {
      // Process message and generate response
      const response = await sendChatbotMessage(input);
      
      // Add bot response
      setMessages(prev => [...prev, { 
        text: response.data.response, 
        sender: 'bot',
        timestamp: new Date()
      }]);
      
      // Check if we should show email option
      if (response.data.response.includes('send email reminders')) {
        setShowEmailOption(true);
      }
    } catch (error) {
      console.error('Error sending message to chatbot:', error);
      setError('Failed to send message. Please try again.');
      setMessages(prev => [...prev, { 
        text: "Sorry, I'm having trouble processing your request. Please try again later.", 
        sender: 'bot',
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGetReminders = async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await getChatbotReminders();
      setMessages(prev => [...prev, { 
        text: response.data.message, 
        sender: 'bot',
        timestamp: new Date()
      }]);
      
      // Show email option if there are bills
      if (response.data.message.includes('upcoming bills')) {
        setShowEmailOption(true);
      }
    } catch (error) {
      console.error('Error getting reminders:', error);
      setError('Failed to get reminders. Please try again.');
      setMessages(prev => [...prev, { 
        text: "Sorry, I couldn't retrieve your reminders. Please try again later.", 
        sender: 'bot',
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendEmailReminders = async () => {
    setIsLoading(true);
    setShowEmailOption(false);
    setError('');
    
    try {
      const response = await sendEmailReminders();
      setMessages(prev => [...prev, { 
        text: response.data.message, 
        sender: 'bot',
        timestamp: new Date()
      }]);
    } catch (error) {
      console.error('Error sending email reminders:', error);
      setError('Failed to send email reminders. Please try again.');
      setMessages(prev => [...prev, { 
        text: "Sorry, I couldn't send email reminders. Please try again later.", 
        sender: 'bot',
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickActions = [
    { label: 'Show my bills', message: 'What bills do I have due?' },
    { label: 'Upcoming reminders', message: 'Show my upcoming reminders' },
    { label: 'Send reminders', message: 'Can you send me reminders?' },
    { label: 'Help', message: 'What can you help me with?' }
  ];

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
        <Avatar sx={{ bgcolor: 'primary.main', mr: 1 }}>
          <BotIcon />
        </Avatar>
        <Typography variant="h6">
          Bill Reminder Assistant
        </Typography>
        <Chip 
          label="Online" 
          size="small" 
          color="success" 
          variant="outlined"
          sx={{ ml: 2 }}
        />
      </Box>
      
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Quick Actions */}
      <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
        {quickActions.map((action, index) => (
          <Fade in key={index} timeout={index * 100}>
            <Chip
              label={action.label}
              variant="outlined"
              onClick={() => setInput(action.message)}
              disabled={isLoading}
              clickable
            />
          </Fade>
        ))}
        <Button
          variant="contained"
          size="small"
          startIcon={<EmailIcon />}
          onClick={handleGetReminders}
          disabled={isLoading}
          sx={{ borderRadius: 4 }}
        >
          Check Reminders
        </Button>
      </Box>

      <Paper 
        variant="outlined" 
        sx={{ 
          height: '400px', 
          display: 'flex', 
          flexDirection: 'column',
          borderRadius: 2,
          overflow: 'hidden'
        }}
      >
        <Box sx={{ 
          flexGrow: 1, 
          overflow: 'auto', 
          p: 2,
          bgcolor: 'grey.50'
        }}>
          <List sx={{ py: 0 }}>
            {messages.map((message, index) => (
              <Fade in key={index} timeout={300}>
                <ListItem sx={{ 
                  justifyContent: message.sender === 'user' ? 'flex-end' : 'flex-start',
                  alignItems: 'flex-start',
                  py: 1
                }}>
                  {message.sender === 'bot' && (
                    <Avatar sx={{ 
                      mr: 1, 
                      bgcolor: 'primary.main',
                      width: 32,
                      height: 32
                    }}>
                      <BotIcon fontSize="small" />
                    </Avatar>
                  )}
                  <Box sx={{ maxWidth: '70%' }}>
                    <Paper 
                      elevation={1} 
                      sx={{ 
                        p: 1.5,
                        bgcolor: message.sender === 'bot' ? 'primary.light' : 'secondary.light',
                        color: message.sender === 'bot' ? 'primary.contrastText' : 'secondary.contrastText',
                        borderRadius: message.sender === 'bot' ? '18px 18px 18px 4px' : '18px 18px 4px 18px'
                      }}
                    >
                      <ListItemText 
                        primary={message.text} 
                        primaryTypographyProps={{ 
                          sx: { whiteSpace: 'pre-line' } 
                        }}
                      />
                    </Paper>
                    <Typography 
                      variant="caption" 
                      color="textSecondary" 
                      sx={{ 
                        display: 'block',
                        textAlign: message.sender === 'bot' ? 'left' : 'right',
                        mt: 0.5,
                        px: 1
                      }}
                    >
                      {formatTime(message.timestamp)}
                    </Typography>
                  </Box>
                  {message.sender === 'user' && (
                    <Avatar sx={{ 
                      ml: 1, 
                      bgcolor: 'secondary.main',
                      width: 32,
                      height: 32
                    }}>
                      <UserIcon fontSize="small" />
                    </Avatar>
                  )}
                </ListItem>
              </Fade>
            ))}
            {isLoading && (
              <ListItem sx={{ justifyContent: 'flex-start', alignItems: 'flex-start' }}>
                <Avatar sx={{ 
                  mr: 1, 
                  bgcolor: 'primary.main',
                  width: 32,
                  height: 32
                }}>
                  <BotIcon fontSize="small" />
                </Avatar>
                <Paper sx={{ 
                  p: 1.5, 
                  bgcolor: 'primary.light', 
                  color: 'primary.contrastText',
                  borderRadius: '18px 18px 18px 4px'
                }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Box className="spinner" sx={{ 
                      width: 16, 
                      height: 16, 
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderTop: '2px solid white',
                      borderRadius: '50%',
                      mr: 1
                    }} />
                    <Typography variant="body2">Thinking...</Typography>
                  </Box>
                </Paper>
              </ListItem>
            )}
            <div ref={messagesEndRef} />
          </List>
        </Box>
        
        <Collapse in={showEmailOption}>
          <Box sx={{ 
            p: 1.5, 
            bgcolor: 'warning.light', 
            display: 'flex', 
            justifyContent: 'center',
            borderTop: '1px solid',
            borderColor: 'warning.main'
          }}>
            <Button
              variant="contained"
              startIcon={<EmailIcon />}
              onClick={handleSendEmailReminders}
              disabled={isLoading}
              size="small"
              sx={{ 
                borderRadius: 2,
                bgcolor: 'warning.dark',
                '&:hover': { bgcolor: 'warning.main' }
              }}
            >
              Send Email Reminders
            </Button>
          </Box>
        </Collapse>
        
        <Divider />
        <Box sx={{ p: 2, display: 'flex', bgcolor: 'background.paper' }}>
          <TextField
            fullWidth
            variant="outlined"
            placeholder="Type your message here..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={isLoading}
            multiline
            maxRows={3}
            size="small"
            sx={{ 
              borderRadius: 2,
              '& .MuiOutlinedInput-root': {
                borderRadius: 2
              }
            }}
          />
          <IconButton 
            color="primary" 
            sx={{ ml: 1 }} 
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            size="large"
          >
            <SendIcon />
          </IconButton>
        </Box>
      </Paper>
    </Box>
  );
};

export default ChatBot;