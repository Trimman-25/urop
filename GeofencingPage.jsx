import React, { useState, useEffect } from 'react';
import { Box, Paper, Typography, Button, TextField, List, ListItem, ListItemText, IconButton, ToggleButton, ToggleButtonGroup, Select, MenuItem, InputLabel, FormControl } from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { MapContainer, TileLayer, Circle, Polygon, useMapEvents } from 'react-leaflet';
import api from '../services/api';

const DrawingController = ({ active, type, onPointsChange }) => {
    const [points, setPoints] = useState([]);

    useMapEvents({
        click(e) {
            if (!active) return;
            const newPoint = [e.latlng.lat, e.latlng.lng];

            if (type === 'circle') {
                // Only one point for circle center
                setPoints([newPoint]);
                onPointsChange([newPoint]);
            } else {
                // Polygon - append
                const newPoints = [...points, newPoint];
                setPoints(newPoints);
                onPointsChange(newPoints);
            }
        }
    });

    return null; // Logic only
};

const GeofencingPage = () => {
    const [geofences, setGeofences] = useState([]);
    const [drawMode, setDrawMode] = useState(null); // 'circle' | 'polygon' | null
    const [tempPoints, setTempPoints] = useState([]);
    const [name, setName] = useState('');
    const [hazardType, setHazardType] = useState('Fire Risk');
    const [inputLat, setInputLat] = useState('');
    const [inputLng, setInputLng] = useState('');
    const [inputRadius, setInputRadius] = useState('500');
    const [radiusUnit, setRadiusUnit] = useState('m');

    useEffect(() => {
        fetchGeofences();
    }, []);

    const fetchGeofences = async () => {
        try {
            const { data } = await api.get('/geofences');
            // If empty (or DB down), load mock data for demonstration
            if (!data || data.length === 0) {
                setGeofences([
                    { _id: 'mock1', name: 'Central Park Safe Zone', type: 'circle', center: [40.7829, -73.9654], radius: 800 },
                    { _id: 'mock2', name: 'Industrial Sector', type: 'polygon', points: [[40.71, -74.00], [40.72, -74.01], [40.72, -73.99]], }
                ]);
            } else {
                setGeofences(data);
            }
        } catch (err) {
            console.error('Failed to fetch geofences, using mock data:', err);
            setGeofences([
                { _id: 'mock1', name: 'Central Park Safe Zone (Mock)', type: 'circle', center: [40.7829, -73.9654], radius: 800 },
                { _id: 'mock2', name: 'Industrial Sector (Mock)', type: 'polygon', points: [[40.71, -74.00], [40.72, -74.01], [40.72, -73.99]], }
            ]);
        }
    };

    const handleManualUpdate = () => {
        if (inputLat && inputLng) {
            setTempPoints([[parseFloat(inputLat), parseFloat(inputLng)]]);
        }
    };

    const handleSave = async () => {
        if (!name || tempPoints.length === 0) return;

        const payload = {
            name,
            type: drawMode,
            hazardType
        };

        if (drawMode === 'circle') {
            payload.center = tempPoints[0];
            const r = parseFloat(inputRadius);
            payload.radius = radiusUnit === 'km' ? r * 1000 : r;
        } else {
            payload.points = tempPoints;
        }

        try {
            await api.post('/geofences', payload);
            fetchGeofences();
            handleCancel();
        } catch (err) {
            console.error(err);
            // Mock save for demo if backend fails
            const newGeo = { ...payload, _id: Date.now() };
            setGeofences(prev => [...prev, newGeo]);
            handleCancel();
        }
    };

    const handleCancel = () => {
        setDrawMode(null);
        setTempPoints([]);
        setName('');
        setInputLat('');
        setInputLng('');
        setInputRadius('500');
        setHazardType('Fire Risk');
    };

    const handleDelete = async (id) => {
        try {
            await api.delete(`/geofences/${id}`);
            fetchGeofences();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <Box sx={{ display: 'flex', height: 'calc(100vh - 120px)', gap: 3 }}>
            {/* Sidebar Controls */}
            <Paper sx={{ width: 350, display: 'flex', flexDirection: 'column', height: '100%' }}>
                <Box sx={{ p: 3, flexGrow: 1, overflowY: 'auto' }}>
                    <Typography variant="h5" sx={{ mb: 3 }}>Geofence Manager</Typography>

                    {!drawMode ? (
                        <Box>
                            <Button variant="contained" fullWidth sx={{ mb: 2 }} onClick={() => setDrawMode('circle')}>
                                New Circular Zone
                            </Button>
                            <Button variant="outlined" fullWidth sx={{ mb: 4 }} onClick={() => setDrawMode('polygon')}>
                                New Polygon Zone
                            </Button>

                            <Typography variant="subtitle1" sx={{ mb: 1 }}>Active Zones</Typography>
                            <List>
                                {geofences.map((geo) => (
                                    <ListItem
                                        key={geo._id}
                                        secondaryAction={
                                            <IconButton edge="end" onClick={() => handleDelete(geo._id)}>
                                                <DeleteIcon color="error" />
                                            </IconButton>
                                        }
                                        sx={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}
                                    >
                                        <ListItemText
                                            primary={geo.name}
                                            secondary={
                                                <>
                                                    <Typography variant="caption" display="block">{geo.hazardType || 'General'}</Typography>
                                                    {`${geo.type} ${geo.type === 'circle' ? `(${geo.radius}m)` : ''}`}
                                                </>
                                            }
                                        />
                                    </ListItem>
                                ))}
                            </List>
                        </Box>
                    ) : (
                        <Box>
                            <Typography variant="h6" color="primary" sx={{ mb: 2 }}>
                                {drawMode === 'circle' ? 'Add Circular Zone' : 'Add Polygon Zone'}
                            </Typography>

                            <TextField
                                label="Zone Name"
                                fullWidth
                                variant="outlined"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                sx={{ mb: 2 }}
                            />

                            <FormControl fullWidth sx={{ mb: 2 }}>
                                <InputLabel>Hazard Type</InputLabel>
                                <Select
                                    value={hazardType}
                                    label="Hazard Type"
                                    onChange={(e) => setHazardType(e.target.value)}
                                >
                                    <MenuItem value="Fire Risk">Fire Risk</MenuItem>
                                    <MenuItem value="Flood Zone">Flood Zone</MenuItem>
                                    <MenuItem value="Landslide">Landslide</MenuItem>
                                    <MenuItem value="Restricted Area">Restricted Area</MenuItem>
                                </Select>
                            </FormControl>

                            {drawMode === 'circle' && (
                                <>
                                    <Typography variant="subtitle2" sx={{ mt: 1, mb: 1 }}>Location & Size</Typography>
                                    <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                                        <TextField
                                            label="Lat"
                                            size="small"
                                            type="number"
                                            value={inputLat}
                                            onChange={(e) => setInputLat(e.target.value)}
                                        />
                                        <TextField
                                            label="Lng"
                                            size="small"
                                            type="number"
                                            value={inputLng}
                                            onChange={(e) => setInputLng(e.target.value)}
                                        />
                                    </Box>

                                    <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                                        <TextField
                                            label="Radius"
                                            type="number"
                                            fullWidth
                                            value={inputRadius}
                                            onChange={(e) => setInputRadius(e.target.value)}
                                        />
                                        <FormControl sx={{ minWidth: 100 }}>
                                            <Select
                                                value={radiusUnit}
                                                onChange={(e) => setRadiusUnit(e.target.value)}
                                                size="small"
                                            >
                                                <MenuItem value="m">Meters</MenuItem>
                                                <MenuItem value="km">Km</MenuItem>
                                            </Select>
                                        </FormControl>
                                    </Box>
                                    <Button variant="outlined" size="small" onClick={handleManualUpdate} sx={{ mb: 2, width: '100%' }}>
                                        Update Map Preview
                                    </Button>
                                </>
                            )}

                            {drawMode === 'polygon' && (
                                <Typography variant="caption" display="block" sx={{ mb: 2, color: 'text.secondary' }}>
                                    Click on the map to add points for the polygon area.
                                </Typography>
                            )}

                            <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                                <Button variant="contained" onClick={handleSave} disabled={drawMode === 'polygon' && tempPoints.length < 3}>
                                    Save Zone
                                </Button>
                                <Button onClick={handleCancel}>Cancel</Button>
                            </Box>
                        </Box>
                    )}
                </Box>
            </Paper>

            {/* Map */}
            <Paper sx={{ flexGrow: 1, overflow: 'hidden', borderRadius: 4 }}>
                <MapContainer center={[40.7128, -74.0060]} zoom={13} style={{ height: '100%', width: '100%' }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

                    <DrawingController
                        active={!!drawMode}
                        type={drawMode}
                        onPointsChange={setTempPoints}
                    />

                    {/* Render Existing Geofences */}
                    {geofences.map(geo => {
                        if (geo.type === 'circle') {
                            return <Circle key={geo._id} center={geo.center} radius={geo.radius} pathOptions={{ color: 'blue', fillOpacity: 0.2 }} />
                        }
                        if (geo.type === 'polygon') {
                            return <Polygon key={geo._id} positions={geo.points} pathOptions={{ color: 'blue', fillOpacity: 0.2 }} />
                        }
                        return null;
                    })}

                    {/* Render Active Drawing */}
                    {drawMode === 'circle' && tempPoints.length > 0 && (
                        <Circle center={tempPoints[0]} radius={parseInt(radius)} pathOptions={{ color: 'red', dashArray: '5, 5' }} />
                    )}
                    {drawMode === 'polygon' && tempPoints.length > 0 && (
                        <Polygon positions={tempPoints} pathOptions={{ color: 'red', dashArray: '5, 5' }} />
                    )}
                </MapContainer>
            </Paper>
        </Box>
    );
};

export default GeofencingPage;
