import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography, // Added missing import
  Alert // Added missing import
} from '@mui/material';
import { 
  MoreVert as MoreIcon, 
  Edit as EditIcon, 
  Delete as DeleteIcon,
  CheckCircle as PaidIcon
} from '@mui/icons-material';
import { format, isPast, parseISO } from 'date-fns';
import { updateBill, deleteBill, markBillAsPaid } from '../services/api';

const BillList = ({ bills, refreshBills }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedBill, setSelectedBill] = useState(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editBill, setEditBill] = useState({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [error, setError] = useState(''); // Added error state

  const handleMenuOpen = (event, bill) => {
    setAnchorEl(event.currentTarget);
    setSelectedBill(bill);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedBill(null);
  };

  const handleEditClick = () => {
    setEditBill(selectedBill);
    setEditDialogOpen(true);
    handleMenuClose();
  };

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  const handleMarkAsPaid = async () => {
    try {
      await markBillAsPaid(selectedBill._id);
      refreshBills();
      handleMenuClose();
    } catch (error) {
      console.error('Error marking bill as paid:', error);
      setError('Failed to mark bill as paid. Please try again.');
    }
  };

  const handleEditSave = async () => {
    try {
      await updateBill(editBill._id, editBill);
      setEditDialogOpen(false);
      refreshBills();
    } catch (error) {
      console.error('Error updating bill:', error);
      setError('Failed to update bill. Please try again.');
    }
  };

  const handleDeleteConfirm = async () => {
    try {
      await deleteBill(selectedBill._id);
      setDeleteDialogOpen(false);
      refreshBills();
    } catch (error) {
      console.error('Error deleting bill:', error);
      setError('Failed to delete bill. Please try again.');
    }
  };

  const getStatus = (bill) => {
    if (bill.isPaid) {
      return <Chip label="Paid" color="success" size="small" />;
    }
    
    const dueDate = parseISO(bill.dueDate);
    if (isPast(dueDate)) {
      return <Chip label="Overdue" color="error" size="small" />;
    }
    
    return <Chip label="Upcoming" color="warning" size="small" />;
  };

  const getCategoryColor = (category) => {
    const colors = {
      utilities: 'primary',
      rent: 'secondary',
      credit: 'error',
      loan: 'warning',
      subscription: 'info',
      other: 'default'
    };
    
    return colors[category] || 'default';
  };

  if (bills.length === 0) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <Typography variant="h6" color="textSecondary">
          No bills found. Add your first bill to get started!
        </Typography>
      </Paper>
    );
  }

  return (
    <>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      
      <TableContainer component={Paper}>
        <Table className="professional-table">
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Due Date</TableCell>
              <TableCell>Frequency</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {bills.map((bill) => (
              <TableRow key={bill._id} hover>
                <TableCell>{bill.name}</TableCell>
                <TableCell>${bill.amount}</TableCell>
                <TableCell>{format(parseISO(bill.dueDate), 'MMM dd, yyyy')}</TableCell>
                <TableCell>{bill.frequency}</TableCell>
                <TableCell>
                  <Chip 
                    label={bill.category} 
                    color={getCategoryColor(bill.category)} 
                    size="small" 
                  />
                </TableCell>
                <TableCell>{getStatus(bill)}</TableCell>
                <TableCell align="right">
                  <IconButton onClick={(e) => handleMenuOpen(e, bill)} size="small">
                    <MoreIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        MenuListProps={{
          'aria-labelledby': 'basic-button',
        }}
      >
        <MenuItem onClick={handleEditClick}>
          <EditIcon sx={{ mr: 1 }} /> Edit
        </MenuItem>
        {!selectedBill?.isPaid && (
          <MenuItem onClick={handleMarkAsPaid}>
            <PaidIcon sx={{ mr: 1 }} /> Mark as Paid
          </MenuItem>
        )}
        <MenuItem onClick={handleDeleteClick}>
          <DeleteIcon sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Edit Bill</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Bill Name"
            fullWidth
            variant="outlined"
            value={editBill.name || ''}
            onChange={(e) => setEditBill({...editBill, name: e.target.value})}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Amount"
            type="number"
            fullWidth
            variant="outlined"
            value={editBill.amount || ''}
            onChange={(e) => setEditBill({...editBill, amount: e.target.value})}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Due Date"
            type="date"
            fullWidth
            variant="outlined"
            InputLabelProps={{ shrink: true }}
            value={editBill.dueDate ? format(parseISO(editBill.dueDate), 'yyyy-MM-dd') : ''}
            onChange={(e) => setEditBill({...editBill, dueDate: e.target.value})}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Frequency"
            select
            fullWidth
            variant="outlined"
            value={editBill.frequency || ''}
            onChange={(e) => setEditBill({...editBill, frequency: e.target.value})}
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
            value={editBill.category || ''}
            onChange={(e) => setEditBill({...editBill, category: e.target.value})}
          >
            <MenuItem value="utilities">Utilities</MenuItem>
            <MenuItem value="rent">Rent/Mortgage</MenuItem>
            <MenuItem value="credit">Credit Card</MenuItem>
            <MenuItem value="loan">Loan</MenuItem>
            <MenuItem value="subscription">Subscription</MenuItem>
            <MenuItem value="other">Other</MenuItem>
          </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleEditSave} variant="contained">Save Changes</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the bill "{selectedBill?.name}"? This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default BillList;