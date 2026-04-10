import React, { useState, useEffect } from 'react';
import { Box, Paper, Typography, Button, Slider, TextField, Switch, FormControlLabel, Grid, Divider } from '@mui/material';
import api from '../services/api';

const SettingsPage = () => {
    const [sensorCount, setSensorCount] = useState(10);
    const [simulating, setSimulating] = useState(false);
    const [intervalId, setIntervalId] = useState(null);

    const handleGenerate = async () => {
        try {
            await api.post('/sensors/simulate-data', { count: sensorCount });
            console.log('Data simulated');
        } catch (err) {
            console.error(err);
        }
    };

    const toggleSimulation = () => {
        if (simulating) {
            clearInterval(intervalId);
            setSimulating(false);
        } else {
            handleGenerate(); // Immediate
            const id = setInterval(handleGenerate, 5000); // Every 5s
            setIntervalId(id);
            setSimulating(true);
        }
    };

    useEffect(() => {
        return () => clearInterval(intervalId);
    }, [intervalId]);

    return (
        <Box maxWidth="md" mx="auto">
            <Typography variant="h4" mb={3} fontWeight="bold">Settings</Typography>

            {/* Simulation */}
            <Paper sx={{ p: 4, mb: 3 }}>
                <Typography variant="h6" mb={2}>Data Simulation</Typography>
                <Grid container spacing={3} alignItems="center">
                    <Grid item xs={12} sm={6}>
                        <Typography gutterBottom>Number of Sensors to Simulate</Typography>
                        <Slider
                            value={sensorCount}
                            onChange={(e, v) => setSensorCount(v)}
                            min={1} max={50}
                            valueLabelDisplay="auto"
                        />
                    </Grid>
                    <Grid item xs={12} sm={6} display="flex" gap={2} justifyContent="flex-end">
                        <Button variant="outlined" onClick={handleGenerate}>
                            Generate Once
                        </Button>
                        <Button variant="contained" color={simulating ? "error" : "primary"} onClick={toggleSimulation}>
                            {simulating ? "Stop Simulation" : "Start Auto-Sim"}
                        </Button>
                    </Grid>
                </Grid>
            </Paper>

            {/* Thresholds (Mock) */}
            <Paper sx={{ p: 4, mb: 3 }}>
                <Typography variant="h6" mb={2}>Alert Thresholds</Typography>
                <Grid container spacing={3}>
                    <Grid item xs={12} sm={4}>
                        <TextField label="Max Temp (°C)" defaultValue={60} fullWidth />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                        <TextField label="Max Smoke" defaultValue={80} fullWidth />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                        <TextField label="Max Gas" defaultValue={70} fullWidth />
                    </Grid>
                </Grid>
            </Paper>

            {/* System Info */}
            <Paper sx={{ p: 4 }}>
                <Typography variant="h6" mb={2}>System Information</Typography>
                <Typography variant="body2" color="text.secondary">Version: 1.0.0 (Beta)</Typography>
                <Typography variant="body2" color="text.secondary">Environment: Development</Typography>
                <Typography variant="body2" color="text.secondary">Database: MongoDB</Typography>
                <Typography variant="body2" color="text.secondary">Backend: Express.js + Socket.IO</Typography>
            </Paper>
        </Box>
    );
};

export default SettingsPage;
