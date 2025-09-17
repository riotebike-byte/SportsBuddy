import React from 'react';
import { Container, Typography, Box, Paper } from '@mui/material';

const Register = () => {
  return (
    <Container maxWidth="sm">
      <Box sx={{ py: 4 }}>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
            Sign Up
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Registration system coming soon!
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};

export default Register;