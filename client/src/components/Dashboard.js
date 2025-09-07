import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Grid, 
  Paper, 
  Typography, 
  Card, 
  CardContent,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Box,
  Alert,
  Fade
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material'; // Removed unused NotificationsIcon
import BillList from './BillList';
import ChatBot from './ChatBot';
import LoadingSpinner from './LoadingSpinner';
import EmptyState from './EmptyState';
import { getBills, createBill } from '../services/api';

const Dashboard = ({ user }) => {
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [newBill, setNewBill] = useState({
    name: '',
    amount: '',
    dueDate: '',
    frequency: 'monthly',
    category: 'other'
  });

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await getBills();
      setBills(response.data.data);
    } catch (error) {
      console.error('Error fetching bills:', error);
      setError('Failed to load bills. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBill = async () => {
    try {
      setError('');
      await createBill(newBill);
      setOpenDialog(false);
      setNewBill({ name: '', amount: '', dueDate: '', frequency: 'monthly', category: 'other' });
      fetchBills();
    } catch (error) {
      console.error('Error creating bill:', error);
      setError('Failed to create bill. Please try again.');
    }
  };

  const upcomingBills = bills.filter(bill => !bill.isPaid && new Date(bill.dueDate) > new Date());
  const overdueBills = bills.filter(bill => !bill.isPaid && new Date(bill.dueDate) < new Date());
  const paidBills = bills.filter(bill => bill.isPaid);

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <LoadingSpinner message="Loading your bills..." />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Fade in={!loading} timeout={500}>
        <div>
          {error && (
            <Alert 
              severity="error" 
              sx={{ mb: 3 }} 
              onClose={() => setError('')}
            >
              {error}
            </Alert>
          )}
          
          <Grid container spacing={3}>
            {/* Header */}
            <Grid item xs={12}>
              <Paper 
                sx={{ 
                  p: 3, 
                  display: 'flex', 
                  flexDirection: 'column',
                  background: 'linear-gradient(135deg, #1976d2 0%, #0d47a1 100%)',
                  color: 'white',
                  borderRadius: 2
                }}
              >
                <Typography component="h1" variant="h4" gutterBottom>
                  Bill Reminder Dashboard
                </Typography>
                <Typography variant="subtitle1">
                  Welcome back, {user.name}! Here's an overview of your bills.
                </Typography>
              </Paper>
            </Grid>
            
            {/* Stats Cards */}
            <Grid item xs={12} sm={6} md={3}>
              <Card className="hover-card" sx={{ borderRadius: 2 }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography color="textSecondary" gutterBottom>
                    Total Bills
                  </Typography>
                  <Typography variant="h4" component="div" color="primary.main" fontWeight="600">
                    {bills.length}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card className="hover-card" sx={{ borderRadius: 2 }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography color="textSecondary" gutterBottom>
                    Upcoming
                  </Typography>
                  <Typography variant="h4" component="div" color="warning.main" fontWeight="600">
                    {upcomingBills.length}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card className="hover-card" sx={{ borderRadius: 2 }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography color="textSecondary" gutterBottom>
                    Overdue
                  </Typography>
                  <Typography variant="h4" component="div" color="error.main" fontWeight="600">
                    {overdueBills.length}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Card className="hover-card" sx={{ borderRadius: 2 }}>
                <CardContent sx={{ textAlign: 'center' }}>
                  <Typography color="textSecondary" gutterBottom>
                    Paid
                  </Typography>
                  <Typography variant="h4" component="div" color="success.main" fontWeight="600">
                    {paidBills.length}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Bill List */}
            <Grid item xs={12}>
              <Paper sx={{ p: 3, display: 'flex', flexDirection: 'column', borderRadius: 2 }}>
                <Box sx={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center', 
                  marginBottom: '24px',
                  flexWrap: 'wrap',
                  gap: 2
                }}>
                  <Typography component="h2" variant="h5">
                    Your Bills
                  </Typography>
                  <Button 
                    variant="contained" 
                    startIcon={<AddIcon />}
                    onClick={() => setOpenDialog(true)}
                    sx={{ borderRadius: 2 }}
                  >
                    Add Bill
                  </Button>
                </Box>
                
                {bills.length === 0 ? (
                  <EmptyState
                    title="No bills yet"
                    description="Get started by adding your first bill to track"
                    buttonText="Add Your First Bill"
                    onButtonClick={() => setOpenDialog(true)}
                  />
                ) : (
                  <BillList bills={bills} refreshBills={fetchBills} />
                )}
              </Paper>
            </Grid>

            {/* ChatBot */}
            <Grid item xs={12}>
              <Paper sx={{ 
                p: 3, 
                display: 'flex', 
                flexDirection: 'column',
                borderRadius: 2
              }}>
                <ChatBot user={user} bills={bills} />
              </Paper>
            </Grid>
          </Grid>

          {/* Add Bill Dialog */}
          <Dialog 
            open={openDialog} 
            onClose={() => setOpenDialog(false)} 
            maxWidth="sm" 
            fullWidth
            PaperProps={{ sx: { borderRadius: 2 } }}
          >
            <DialogTitle sx={{ 
              bgcolor: 'primary.main', 
              color: 'white',
              fontWeight: 600
            }}>
              Add New Bill
            </DialogTitle>
            <DialogContent sx={{ pt: 3 }}>
              <TextField
                autoFocus
                margin="dense"
                label="Bill Name"
                fullWidth
                variant="outlined"
                value={newBill.name}
                onChange={(e) => setNewBill({...newBill, name: e.target.value})}
                sx={{ mb: 2 }}
              />
              <TextField
                margin="dense"
                label="Amount"
                type="number"
                fullWidth
                variant="outlined"
                value={newBill.amount}
                onChange={(e) => setNewBill({...newBill, amount: e.target.value})}
                sx={{ mb: 2 }}
                InputProps={{
                  startAdornment: '$'
                }}
              />
              <TextField
                margin="dense"
                label="Due Date"
                type="date"
                fullWidth
                variant="outlined"
                InputLabelProps={{ shrink: true }}
                value={newBill.dueDate}
                onChange={(e) => setNewBill({...newBill, dueDate: e.target.value})}
                sx={{ mb: 2 }}
              />
              <TextField
                margin="dense"
                label="Frequency"
                select
                fullWidth
                variant="outlined"
                value={newBill.frequency}
                onChange={(e) => setNewBill({...newBill, frequency: e.target.value})}
                sx={{ mb: 2 }}
              >
                <MenuItem value="monthly">Monthly</MenuItem>
                <MenuItem value="quarterly">Quarterly</MenuItem>
                <MenuItem value="yearly">Yearly</MenuItem>
                <MenuItem value="one-time">One Time</MenuItem>
              </TextField>
              <TextField
                margin="dense"
                label="Category"
                select
                fullWidth
                variant="outlined"
                value={newBill.category}
                onChange={(e) => setNewBill({...newBill, category: e.target.value})}
              >
                <MenuItem value="utilities">Utilities</MenuItem>
                <MenuItem value="rent">Rent/Mortgage</MenuItem>
                <MenuItem value="credit">Credit Card</MenuItem>
                <MenuItem value="loan">Loan</MenuItem>
                <MenuItem value="subscription">Subscription</MenuItem>
                <MenuItem value="other">Other</MenuItem>
              </TextField>
            </DialogContent>
            <DialogActions sx={{ p: 2 }}>
              <Button 
                onClick={() => setOpenDialog(false)}
                sx={{ borderRadius: 1 }}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleCreateBill} 
                variant="contained"
                sx={{ borderRadius: 1 }}
                disabled={!newBill.name || !newBill.amount || !newBill.dueDate}
              >
                Add Bill
              </Button>
            </DialogActions>
          </Dialog>
        </div>
      </Fade>
    </Container>
  );
};

export default Dashboard;