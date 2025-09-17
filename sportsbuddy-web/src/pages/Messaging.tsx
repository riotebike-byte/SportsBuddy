import React from 'react';
import { Container, Typography, Box, Paper } from '@mui/material';

const Messaging = () => {
  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
          Messages
        </Typography>
        <Paper sx={{ p: 4, textAlign: 'center' }}>
          <Typography variant="h6" color="text.secondary">
            Messaging feature coming soon!
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 2 }}>
            Connect with other players and coordinate your games.
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
};

export default Messaging;