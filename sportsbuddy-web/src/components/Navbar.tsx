import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
} from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import SportsIcon from '@mui/icons-material/Sports';

const Navbar = () => {
  const location = useLocation();

  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Find Venues', path: '/venues' },
    { label: 'Find Players', path: '/matching' },
    { label: 'Messages', path: '/messages' },
    { label: 'Profile', path: '/profile' },
  ];

  return (
    <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
      <Toolbar>
        <IconButton
          component={Link}
          to="/"
          sx={{ color: 'inherit', mr: 2 }}
        >
          <SportsIcon />
        </IconButton>
        <Typography
          variant="h6"
          component={Link}
          to="/"
          sx={{
            flexGrow: 1,
            textDecoration: 'none',
            color: 'inherit',
            fontWeight: 'bold',
          }}
        >
          SportsBuddy
        </Typography>
        <Box sx={{ display: { xs: 'none', sm: 'flex' } }}>
          {navItems.map((item) => (
            <Button
              key={item.path}
              component={Link}
              to={item.path}
              color="inherit"
              sx={{
                mx: 1,
                fontWeight: location.pathname === item.path ? 'bold' : 'normal',
                textDecoration: location.pathname === item.path ? 'underline' : 'none',
              }}
            >
              {item.label}
            </Button>
          ))}
        </Box>
        <Box sx={{ ml: 2 }}>
          <Button component={Link} to="/login" color="inherit">
            Login
          </Button>
          <Button
            component={Link}
            to="/register"
            variant="outlined"
            sx={{
              ml: 1,
              borderColor: 'white',
              color: 'white',
              '&:hover': {
                borderColor: 'white',
                backgroundColor: 'rgba(255,255,255,0.1)',
              },
            }}
          >
            Sign Up
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;