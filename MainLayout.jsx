import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { AppBar, Box, Toolbar, Typography, Button, Container, IconButton } from '@mui/material';
import ForestIcon from '@mui/icons-material/Forest';
import DashboardIcon from '@mui/icons-material/Dashboard';
import MapIcon from '@mui/icons-material/Map';
import SecurityIcon from '@mui/icons-material/Security'; // Geofencing
import NotificationsIcon from '@mui/icons-material/Notifications';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import SettingsIcon from '@mui/icons-material/Settings';

const NAV_ITEMS = [
    { label: 'Dashboard', path: '/', icon: <DashboardIcon /> },
    { label: 'Map View', path: '/map', icon: <MapIcon /> },
    { label: 'Geofencing', path: '/geofencing', icon: <SecurityIcon /> },
    { label: 'Alerts', path: '/alerts', icon: <NotificationsIcon /> },
    { label: 'Analytics', path: '/analytics', icon: <AnalyticsIcon /> },
    { label: 'Settings', path: '/settings', icon: <SettingsIcon /> },
];

const MainLayout = () => {
    const navigate = useNavigate();
    const location = useLocation();

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'background.default' }}>
            <AppBar postion="sticky" sx={{ background: 'rgba(10, 25, 41, 0.7)', backdropFilter: 'blur(20px)' }}>
                <Container maxWidth="xl">
                    <Toolbar disableGutters>
                        <ForestIcon sx={{ display: { xs: 'none', md: 'flex' }, mr: 1, fontSize: 32, color: 'primary.main' }} />
                        <Typography
                            variant="h5"
                            noWrap
                            component="div"
                            onClick={() => navigate('/')}
                            sx={{
                                mr: 4,
                                display: { xs: 'none', md: 'flex' },
                                fontFamily: 'monospace',
                                fontWeight: 700,
                                letterSpacing: '.1rem',
                                color: 'inherit',
                                textDecoration: 'none',
                                cursor: 'pointer',
                                background: 'linear-gradient(45deg, #4caf50 30%, #81c784 90%)',
                                WebkitBackgroundClip: 'text',
                                WebkitTextFillColor: 'transparent',
                            }}
                        >
                            ForestNet
                        </Typography>

                        <Box sx={{ flexGrow: 1, display: 'flex', gap: 1 }}>
                            {NAV_ITEMS.map((item) => (
                                <Button
                                    key={item.path}
                                    startIcon={item.icon}
                                    onClick={() => navigate(item.path)}
                                    sx={{
                                        my: 2,
                                        color: location.pathname === item.path ? 'primary.main' : 'white',
                                        display: 'flex',
                                        background: location.pathname === item.path ? 'rgba(46, 125, 50, 0.1)' : 'transparent',
                                        '&:hover': {
                                            background: 'rgba(255, 255, 255, 0.05)',
                                        }
                                    }}
                                >
                                    {item.label}
                                </Button>
                            ))}
                        </Box>
                    </Toolbar>
                </Container>
            </AppBar>

            <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 0 }}>
                <Container maxWidth="xl">
                    <Outlet />
                </Container>
            </Box>
        </Box>
    );
};

export default MainLayout;
