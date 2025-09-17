import React from 'react';
import { Container, Typography, Box, Paper } from '@mui/material';

const BookingPage = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
          Book Venue
        </Typography>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            Booking system coming soon!
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
            Book your favorite venues with real-time availability and instant confirmation.
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};

export default BookingPage;