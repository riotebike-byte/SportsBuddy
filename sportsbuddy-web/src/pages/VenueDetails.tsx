import React from 'react';
import { Container, Typography, Box, Paper } from '@mui/material';

const VenueDetails = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
          Venue Details
        </Typography>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            Venue details page coming soon!
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
            Detailed venue information, photos, reviews, and booking options.
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};

export default VenueDetails;