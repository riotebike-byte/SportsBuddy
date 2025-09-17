import React from 'react';
import { Container, Typography, Box, Paper } from '@mui/material';

const Profile = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
          Profile
        </Typography>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            Profile management coming soon!
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
            Manage your sports preferences, skill levels, and activity history.
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};

export default Profile;