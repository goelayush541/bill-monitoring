import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

const LoadingSpinner = ({ message = "Loading..." }) => {
  return (
    <Box 
      display="flex" 
      flexDirection="column" 
      alignItems="center" 
      justifyContent="center" 
      py={4}
    >
      <CircularProgress 
        size={40} 
        thickness={4}
        sx={{ 
          color: 'primary.main',
          animation: 'spin 1s linear infinite',
          mb: 2 
        }} 
      />
      <Typography variant="body2" color="textSecondary">
        {message}
      </Typography>
    </Box>
  );
};

export default LoadingSpinner;