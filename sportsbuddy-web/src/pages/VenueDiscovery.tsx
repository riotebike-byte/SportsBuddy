import React, { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { Link } from 'react-router-dom';
import PlaceIcon from '@mui/icons-material/Place';
import StarIcon from '@mui/icons-material/Star';

const VenueDiscovery = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sportFilter, setSportFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');

  // Mock venue data - in real app this would come from API
  const venues = [
    {
      id: 1,
      name: 'City Sports Complex',
      sports: ['Tennis', 'Basketball', 'Swimming'],
      rating: 4.5,
      location: 'Downtown',
      priceRange: '$$',
      image: 'https://via.placeholder.com/300x200?text=Sports+Complex',
      distance: '2.1 km',
    },
    {
      id: 2,
      name: 'Fitness World Gym',
      sports: ['Gym', 'Yoga', 'Pilates'],
      rating: 4.2,
      location: 'Midtown',
      priceRange: '$$$',
      image: 'https://via.placeholder.com/300x200?text=Fitness+Gym',
      distance: '3.5 km',
    },
    {
      id: 3,
      name: 'Riverside Courts',
      sports: ['Tennis', 'Badminton', 'Squash'],
      rating: 4.7,
      location: 'Riverside',
      priceRange: '$',
      image: 'https://via.placeholder.com/300x200?text=Tennis+Courts',
      distance: '1.8 km',
    },
  ];

  const sports = ['Tennis', 'Basketball', 'Swimming', 'Gym', 'Yoga', 'Badminton', 'Squash', 'Soccer'];
  const locations = ['Downtown', 'Midtown', 'Riverside', 'Uptown', 'Suburbs'];

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 'bold' }}>
          Discover Sports Venues
        </Typography>
        <Typography variant="body1" color="text.secondary" paragraph>
          Find the perfect venue for your sport, book instantly, and connect with other players.
        </Typography>

        {/* Search and Filters */}
        <Box sx={{ mb: 4 }}>
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr 1fr' },
              gap: 2,
            }}
          >
            <Box>
              <TextField
                fullWidth
                label="Search venues..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                variant="outlined"
              />
            </Box>
            <Box>
              <FormControl fullWidth>
                <InputLabel>Sport</InputLabel>
                <Select
                  value={sportFilter}
                  label="Sport"
                  onChange={(e) => setSportFilter(e.target.value)}
                >
                  <MenuItem value="">All Sports</MenuItem>
                  {sports.map((sport) => (
                    <MenuItem key={sport} value={sport}>
                      {sport}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            <Box>
              <FormControl fullWidth>
                <InputLabel>Location</InputLabel>
                <Select
                  value={locationFilter}
                  label="Location"
                  onChange={(e) => setLocationFilter(e.target.value)}
                >
                  <MenuItem value="">All Locations</MenuItem>
                  {locations.map((location) => (
                    <MenuItem key={location} value={location}>
                      {location}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            <Box>
              <Button variant="contained" fullWidth sx={{ height: '56px' }}>
                Search
              </Button>
            </Box>
          </Box>
        </Box>

        {/* Venue Cards */}
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
            gap: 3,
          }}
        >
          {venues.map((venue) => (
            <Box key={venue.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                <CardMedia
                  component="img"
                  height="200"
                  image={venue.image}
                  alt={venue.name}
                />
                <CardContent sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
                    {venue.name}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <StarIcon color="primary" fontSize="small" />
                    <Typography variant="body2" sx={{ ml: 0.5, mr: 1 }}>
                      {venue.rating}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {venue.priceRange}
                    </Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <PlaceIcon fontSize="small" color="action" />
                    <Typography variant="body2" color="text.secondary" sx={{ ml: 0.5 }}>
                      {venue.location} • {venue.distance}
                    </Typography>
                  </Box>
                  <Box sx={{ mb: 2 }}>
                    {venue.sports.map((sport) => (
                      <Chip
                        key={sport}
                        label={sport}
                        size="small"
                        sx={{ mr: 0.5, mb: 0.5 }}
                      />
                    ))}
                  </Box>
                  <Button
                    component={Link}
                    to={`/venues/${venue.id}`}
                    variant="contained"
                    fullWidth
                  >
                    View Details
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

export default VenueDiscovery;