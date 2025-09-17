import React from 'react';
import {
  Container,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
} from '@mui/material';
import { Link } from 'react-router-dom';
import SportsIcon from '@mui/icons-material/Sports';
import GroupIcon from '@mui/icons-material/Group';
import PlaceIcon from '@mui/icons-material/Place';

const Home = () => {
  const features = [
    {
      icon: <SportsIcon fontSize="large" color="primary" />,
      title: 'Find Your Sport',
      description: 'Discover venues for 24+ sports from tennis to swimming, basketball to yoga.',
      action: 'Browse Venues',
      link: '/venues',
    },
    {
      icon: <GroupIcon fontSize="large" color="primary" />,
      title: 'Match with Players',
      description: 'Connect with players of your skill level and interests in your area.',
      action: 'Find Players',
      link: '/matching',
    },
    {
      icon: <PlaceIcon fontSize="large" color="primary" />,
      title: 'Book Instantly',
      description: 'Real-time booking for courts, fields, pools, and more across your city.',
      action: 'Book Now',
      link: '/venues',
    },
  ];

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 8, textAlign: 'center' }}>
        <Typography
          variant="h2"
          component="h1"
          gutterBottom
          sx={{ fontWeight: 'bold', mb: 3 }}
        >
          Find Your Perfect Sports Partner
        </Typography>
        <Typography
          variant="h5"
          color="text.secondary"
          paragraph
          sx={{ mb: 4, maxWidth: '800px', mx: 'auto' }}
        >
          Connect with players, discover venues, and book sports activities across all sports.
          From tennis courts to swimming pools, from casual games to competitive tournaments.
        </Typography>
        <Box sx={{ mb: 6 }}>
          <Button
            component={Link}
            to="/register"
            variant="contained"
            size="large"
            sx={{ mr: 2, px: 4, py: 1.5 }}
          >
            Get Started
          </Button>
          <Button
            component={Link}
            to="/venues"
            variant="outlined"
            size="large"
            sx={{ px: 4, py: 1.5 }}
          >
            Browse Venues
          </Button>
        </Box>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          gap: 4,
          mb: 8,
        }}
      >
        {features.map((feature, index) => (
          <Box key={index}>
            <Card
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                textAlign: 'center',
                p: 3,
              }}
            >
              <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ mb: 2 }}>
                  {feature.icon}
                </Box>
                <Typography
                  variant="h5"
                  component="h3"
                  gutterBottom
                  sx={{ fontWeight: 'bold' }}
                >
                  {feature.title}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {feature.description}
                </Typography>
              </CardContent>
              <CardActions sx={{ justifyContent: 'center', pt: 0 }}>
                <Button
                  component={Link}
                  to={feature.link}
                  variant="contained"
                  fullWidth
                >
                  {feature.action}
                </Button>
              </CardActions>
            </Card>
          </Box>
        ))}
      </Box>

      <Box sx={{ py: 6, textAlign: 'center', backgroundColor: '#f5f5f5', borderRadius: 2 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
          Join the SportsBuddy Community
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph sx={{ mb: 3 }}>
          Connect with thousands of sports enthusiasts in your area
        </Typography>
        <Button
          component={Link}
          to="/register"
          variant="contained"
          size="large"
          sx={{ px: 4, py: 1.5 }}
        >
          Sign Up Today
        </Button>
      </Box>
    </Container>
  );
};

export default Home;