import React, { useEffect, useState } from 'react';
import { Grid, Paper, Typography, Box, CircularProgress, Card, CardContent, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import api from '../services/api';
import socket from '../services/socket';
import WhatshotIcon from '@mui/icons-material/Whatshot'; // Fire
import WarningIcon from '@mui/icons-material/Warning';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import SensorsIcon from '@mui/icons-material/Sensors';

const DashboardPage = () => {
    const [sensors, setSensors] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSensors();

        socket.on('sensorUpdate', (updatedSensor) => {
            setSensors((prev) => {
                const index = prev.findIndex((s) => s.sensor_id === updatedSensor.sensor_id);
                if (index !== -1) {
                    const newSensors = [...prev];
                    newSensors[index] = updatedSensor;
                    return newSensors;
                }
                return [...prev, updatedSensor];
            });
        });

        return () => {
            socket.off('sensorUpdate');
        };
    }, []);

    const fetchSensors = async () => {
        try {
            const { data } = await api.get('/sensors');
            setSensors(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const stats = {
        total: sensors.length,
        fireRisk: sensors.filter(s => s.alert_status === 'Fire Risk').length,
        warning: sensors.filter(s => s.alert_status === 'Warning').length,
        normal: sensors.filter(s => s.alert_status === 'Normal').length,
    };

    const getAvg = (key) => {
        if (sensors.length === 0) return 0;
        const sum = sensors.reduce((acc, curr) => acc + (curr[key] || 0), 0);
        return (sum / sensors.length).toFixed(1);
    };

    if (loading) return <CircularProgress />;

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>Dashboard</Typography>

            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Total Sensors" value={stats.total} icon={<SensorsIcon fontSize="large" />} color="#2196f3" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Fire Risk" value={stats.fireRisk} icon={<WhatshotIcon fontSize="large" />} color="#d32f2f" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Warnings" value={stats.warning} icon={<WarningIcon fontSize="large" />} color="#ff9800" />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Normal" value={stats.normal} icon={<CheckCircleIcon fontSize="large" />} color="#4caf50" />
                </Grid>
            </Grid>

            <Typography variant="h5" sx={{ mb: 2 }}>System Averages</Typography>
            <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="subtitle1" color="text.secondary">Temperature</Typography>
                        <Typography variant="h4">{getAvg('temperature')}°C</Typography>
                    </Paper>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="subtitle1" color="text.secondary">Humidity</Typography>
                        <Typography variant="h4">{getAvg('humidity')}%</Typography>
                    </Paper>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="subtitle1" color="text.secondary">Smoke Level</Typography>
                        <Typography variant="h4">{getAvg('smoke')}</Typography>
                    </Paper>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <Paper sx={{ p: 2, textAlign: 'center' }}>
                        <Typography variant="subtitle1" color="text.secondary">Gas Level</Typography>
                        <Typography variant="h4">{getAvg('gas')}</Typography>
                    </Paper>
                </Grid>
            </Grid>

            {/* Sensor Locations Table */}
            <Typography variant="h5" sx={{ mt: 4, mb: 2 }}>Sensor Locations</Typography>
            <Paper sx={{ width: '100%', overflow: 'hidden' }}>
                <TableContainer sx={{ maxHeight: 440 }}>
                    <Table stickyHeader aria-label="sticky table">
                        <TableHead>
                            <TableRow>
                                <TableCell>Sensor ID</TableCell>
                                <TableCell>Coordinates (Lat, Lng)</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell>Last Update</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {sensors.map((sensor) => (
                                <TableRow hover role="checkbox" tabIndex={-1} key={sensor.sensor_id}>
                                    <TableCell>{sensor.sensor_id}</TableCell>
                                    <TableCell>{sensor.latitude?.toFixed(5)}, {sensor.longitude?.toFixed(5)}</TableCell>
                                    <TableCell>
                                        <Typography color={sensor.alert_status === 'Fire Risk' ? 'error' : sensor.alert_status === 'Warning' ? 'warning.main' : 'success.main'} fontWeight="bold">
                                            {sensor.alert_status}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>{new Date(sensor.timestamp).toLocaleTimeString()}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
        </Box>
    );
};

const StatCard = ({ title, value, icon, color }) => (
    <Card sx={{ height: '100%', borderLeft: `6px solid ${color}` }}>
        <CardContent sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box>
                <Typography variant="h6" color="text.secondary">{title}</Typography>
                <Typography variant="h3" fontWeight="bold">{value}</Typography>
            </Box>
            <Box sx={{ color: color }}>
                {icon}
            </Box>
        </CardContent>
    </Card>
);

export default DashboardPage;
