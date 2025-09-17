import React from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Avatar,
  Chip,
  Button,
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import PlaceIcon from '@mui/icons-material/Place';
import StarIcon from '@mui/icons-material/Star';

const PlayerMatching = () => {
  // Mock player data
  const players = [
    {
      id: 1,
      name: 'Alex Johnson',
      sports: ['Tennis', 'Badminton'],
      skillLevel: 'Intermediate',
      location: 'Downtown',
      distance: '2.1 km',
      rating: 4.5,
      gamesPlayed: 23,
    },
    {
      id: 2,
      name: 'Maria Garcia',
      sports: ['Basketball', 'Swimming'],
      skillLevel: 'Advanced',
      location: 'Midtown',
      distance: '3.5 km',
      rating: 4.8,
      gamesPlayed: 41,
    },
    {
      id: 3,
      name: 'David Chen',
      sports: ['Tennis', 'Squash'],
      skillLevel: 'Beginner',
      location: 'Riverside',
      distance: '1.8 km',
      rating: 4.2,
      gamesPlayed: 12,
    },
  ];

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
          Find Your Playing Partner
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Connect with players who match your skill level, interests, and location.
        </Typography>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 3,
          }}
        >
          {players.map((player) => (
            <Box key={player.id}>
              <Card sx={{ height: '100%', p: 2 }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                      <PersonIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                        {player.name}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <StarIcon color="primary" fontSize="small" />
                        <Typography variant="body2" sx={{ ml: 0.5, mr: 1 }}>
                          {player.rating}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          ({player.gamesPlayed} games)
                        </Typography>
                      </Box>
                    </Box>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Sports:
                    </Typography>
                    {player.sports.map((sport) => (
                      <Chip
                        key={sport}
                        label={sport}
                        size="small"
                        sx={{ mr: 0.5, mb: 0.5 }}
                      />
                    ))}
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Chip
                      label={player.skillLevel}
                      variant="outlined"
                      color="primary"
                      size="small"
                    />
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <PlaceIcon fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
                      {player.location} • {player.distance}
                    </Typography>
                  </Box>

                  <Button variant="contained" fullWidth>
                    Connect
                  </Button>
                </CardContent>
              </Card>
            </Box>
          ))}
        </Box>
      </Box>
    </Container>
  );
};

export default PlayerMatching;