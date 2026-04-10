import React, { useState, useEffect } from 'react';
import { Box, Paper, Switch, FormControlLabel, Typography, CircularProgress, TextField, Button } from '@mui/material';
import SensorMap from '../components/SensorMap';
import api from '../services/api';
import socket from '../services/socket';

const MapViewPage = () => {
    const [sensors, setSensors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showHeatmap, setShowHeatmap] = useState(false);
    const [searchLat, setSearchLat] = useState('');
    const [searchLng, setSearchLng] = useState('');
    const [flyToLocation, setFlyToLocation] = useState(null);

    const handleSearchLocation = () => {
        if (searchLat && searchLng) {
            const lat = parseFloat(searchLat);
            const lng = parseFloat(searchLng);
            if (!isNaN(lat) && !isNaN(lng)) {
                setFlyToLocation([lat, lng]);
            }
        }
    };

    useEffect(() => {
        fetchSensors();
        socket.on('sensorUpdate', (u) => {
            setSensors((prev) => {
                const idx = prev.findIndex(s => s.sensor_id === u.sensor_id);
                if (idx !== -1) {
                    const n = [...prev];
                    n[idx] = u;
                    return n;
                }
                return [...prev, u];
            });
        });
        return () => socket.off('sensorUpdate');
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

    if (loading) return <CircularProgress />;

    return (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Paper sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                <Box>
                    <Typography variant="h5" fontWeight="bold">Real-time Sensor Map</Typography>
                </Box>

                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <TextField
                        label="Lat" size="small" sx={{ width: 100 }}
                        value={searchLat} onChange={(e) => setSearchLat(e.target.value)}
                    />
                    <TextField
                        label="Lng" size="small" sx={{ width: 100 }}
                        value={searchLng} onChange={(e) => setSearchLng(e.target.value)}
                    />
                    <Button variant="contained" onClick={handleSearchLocation}>
                        Go to Location
                    </Button>
                </Box>

                <FormControlLabel
                    control={<Switch checked={showHeatmap} onChange={(e) => setShowHeatmap(e.target.checked)} />}
                    label="Heatmap Mode"
                />
            </Paper>

            <Box sx={{ height: '75vh', borderRadius: 4, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
                <SensorMap sensors={sensors} showHeatmap={showHeatmap} flyTo={flyToLocation} />
            </Box>
        </Box>
    );
};

export default MapViewPage;
