import React, { useState, useEffect } from 'react';
import { Box, Paper, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Chip, TextField, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import api from '../services/api';
import socket from '../services/socket';

const AlertsPage = () => {
    const [alerts, setAlerts] = useState([]);
    const [filter, setFilter] = useState('All');
    const [search, setSearch] = useState('');

    useEffect(() => {
        fetchAlerts();

        // Listen for new updates which might be alerts
        socket.on('sensorUpdate', (u) => {
            if (u.alert_status !== 'Normal') {
                setAlerts(prev => [u, ...prev]);
            }
        });

        return () => socket.off('sensorUpdate');
    }, []);

    const fetchAlerts = async () => {
        try {
            const { data } = await api.get('/sensors/alerts');
            setAlerts(data);
        } catch (err) {
            console.error(err);
        }
    };

    const filteredAlerts = alerts.filter(a => {
        if (filter !== 'All' && a.alert_status !== filter) return false;
        if (search && !a.sensor_id.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
    });

    const getChipColor = (status) => {
        if (status === 'Fire Risk') return 'error';
        if (status === 'Warning') return 'warning';
        if (status === 'Tree Poaching') return 'secondary';
        if (status === 'Smoke Detected') return 'default'; // Grey/Dark
        return 'success';
    };

    return (
        <Box>
            <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>System Alerts</Typography>

            <Paper sx={{ p: 2, mb: 3, display: 'flex', gap: 2 }}>
                <TextField
                    label="Search Sensor ID"
                    variant="outlined"
                    size="small"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <FormControl size="small" sx={{ minWidth: 150 }}>
                    <InputLabel>Severity</InputLabel>
                    <Select
                        value={filter}
                        label="Severity"
                        onChange={(e) => setFilter(e.target.value)}
                    >
                        <MenuItem value="All">All</MenuItem>
                        <MenuItem value="Fire Risk">Fire Risk</MenuItem>
                        <MenuItem value="Warning">Warning</MenuItem>
                        <MenuItem value="Tree Poaching">Tree Poaching</MenuItem>
                        <MenuItem value="Smoke Detected">Smoke Detected</MenuItem>
                    </Select>
                </FormControl>
            </Paper>

            <TableContainer component={Paper} sx={{ maxHeight: 600 }}>
                <Table stickyHeader>
                    <TableHead>
                        <TableRow>
                            <TableCell>Timestamp</TableCell>
                            <TableCell>Sensor ID</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Temperature</TableCell>
                            <TableCell>Location</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredAlerts.map((alert, index) => (
                            <TableRow key={alert._id || index}>
                                <TableCell>{new Date(alert.timestamp).toLocaleString()}</TableCell>
                                <TableCell>{alert.sensor_id}</TableCell>
                                <TableCell>
                                    <Chip label={alert.alert_status} color={getChipColor(alert.alert_status)} size="small" />
                                </TableCell>
                                <TableCell>{alert.temperature}°C</TableCell>
                                <TableCell>{alert.latitude.toFixed(4)}, {alert.longitude.toFixed(4)}</TableCell>
                            </TableRow>
                        ))}
                        {filteredAlerts.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} align="center">No alerts found</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>
        </Box>
    );
};

export default AlertsPage;
