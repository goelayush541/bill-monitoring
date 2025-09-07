import React from 'react';
import { Box, Typography, Button } from '@mui/material';

const EmptyState = ({ 
  icon, 
  title, 
  description, 
  buttonText, 
  onButtonClick,
  secondaryButtonText,
  onSecondaryButtonClick 
}) => {
  return (
    <Box 
      textAlign="center" 
      py={6} 
      px={2}
      sx={{
        animation: 'fadeIn 0.5s ease-out'
      }}
    >
      {icon && (
        <Box fontSize="64px" color="grey.400" mb={2}>
          {icon}
        </Box>
      )}
      <Typography variant="h6" gutterBottom color="textSecondary">
        {title}
      </Typography>
      <Typography variant="body2" color="textSecondary" paragraph>
        {description}
      </Typography>
      {buttonText && onButtonClick && (
        <Button 
          variant="contained" 
          onClick={onButtonClick}
          sx={{ mr: secondaryButtonText ? 1 : 0 }}
        >
          {buttonText}
        </Button>
      )}
      {secondaryButtonText && onSecondaryButtonClick && (
        <Button 
          variant="outlined" 
          onClick={onSecondaryButtonClick}
        >
          {secondaryButtonText}
        </Button>
      )}
    </Box>
  );
};

export default EmptyState;