import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Avatar
} from '@mui/material';
import { Logout } from '@mui/icons-material';
import { logoutUser } from '../utils/auth';

const Navbar = ({ user, setUser }) => {
  const handleLogout = () => {
    logoutUser();
    setUser(null);
  };

  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Bill Reminder
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Avatar sx={{ bgcolor: 'secondary.main' }}>
            {user.name.charAt(0).toUpperCase()}
          </Avatar>
          <Typography variant="body1">{user.name}</Typography>
          <Button 
            color="inherit" 
            onClick={handleLogout}
            startIcon={<Logout />}
          >
            Logout
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;