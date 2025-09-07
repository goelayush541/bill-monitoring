import React, { useState } from 'react';
import {
  Container,
  Paper,
  TextField,
  Button,
  Typography,
  Box,
  Link,
  Alert,
  Fade
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

const AuthForm = ({ type, onSubmit, loading, error }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    passwordConfirm: '',
    phone: ''
  });

  const { name, email, password, passwordConfirm, phone } = formData;

  const onChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (type === 'register' && password !== passwordConfirm) {
      return;
    }
    
    const submitData = type === 'login' 
      ? { email, password } 
      : { name, email, password, phone };
    
    onSubmit(submitData);
  };

  return (
    <Container component="main" maxWidth="xs">
      <Fade in timeout={500}>
        <Box
          sx={{
            marginTop: 8,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <Paper elevation={3} sx={{ p: 4, width: '100%', borderRadius: 2 }}>
            <Typography component="h1" variant="h4" align="center" gutterBottom>
              Bill Reminder
            </Typography>
            <Typography component="h2" variant="h5" align="center" gutterBottom>
              {type === 'login' ? 'Sign In' : 'Create Account'}
            </Typography>
            
            {error && (
              <Alert severity="error" sx={{ mb: 2 }} onClose={() => {}}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
              {type === 'register' && (
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  id="name"
                  label="Full Name"
                  name="name"
                  autoComplete="name"
                  autoFocus
                  value={name}
                  onChange={onChange}
                  disabled={loading}
                />
              )}
              <TextField
                margin="normal"
                required
                fullWidth
                id="email"
                label="Email Address"
                name="email"
                autoComplete="email"
                autoFocus={type === 'login'}
                value={email}
                onChange={onChange}
                disabled={loading}
              />
              {type === 'register' && (
                <TextField
                  margin="normal"
                  fullWidth
                  id="phone"
                  label="Phone Number"
                  name="phone"
                  autoComplete="tel"
                  value={phone}
                  onChange={onChange}
                  disabled={loading}
                />
              )}
              <TextField
                margin="normal"
                required
                fullWidth
                name="password"
                label="Password"
                type="password"
                id="password"
                autoComplete={type === 'login' ? 'current-password' : 'new-password'}
                value={password}
                onChange={onChange}
                disabled={loading}
              />
              {type === 'register' && (
                <TextField
                  margin="normal"
                  required
                  fullWidth
                  name="passwordConfirm"
                  label="Confirm Password"
                  type="password"
                  id="passwordConfirm"
                  value={passwordConfirm}
                  onChange={onChange}
                  disabled={loading}
                  error={password !== passwordConfirm && passwordConfirm !== ''}
                  helperText={password !== passwordConfirm && passwordConfirm !== '' ? 'Passwords do not match' : ''}
                />
              )}
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2, borderRadius: 2 }}
                disabled={loading}
              >
                {loading 
                  ? (type === 'login' ? 'Signing In...' : 'Creating Account...') 
                  : (type === 'login' ? 'Sign In' : 'Sign Up')
                }
              </Button>
              <Box textAlign="center">
                <Link 
                  component={RouterLink} 
                  to={type === 'login' ? '/register' : '/login'} 
                  variant="body2"
                >
                  {type === 'login' 
                    ? "Don't have an account? Sign Up" 
                    : "Already have an account? Sign In"
                  }
                </Link>
              </Box>
            </Box>
          </Paper>
        </Box>
      </Fade>
    </Container>
  );
};

export default AuthForm;