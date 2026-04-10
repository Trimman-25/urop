import React, { useState, useEffect } from 'react';
import { Box, Grid, Paper, Typography, MenuItem, Select, FormControl, InputLabel } from '@mui/material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import api from '../services/api';

const AnalyticsPage = () => {
    const [sensors, setSensors] = useState([]);
    const [selectedSensorId, setSelectedSensorId] = useState('');
    const [history, setHistory] = useState([]);

    useEffect(() => {
        fetchSensors();
    }, []);

    useEffect(() => {
        if (selectedSensorId) {
            fetchHistory(selectedSensorId);
        }
    }, [selectedSensorId]);

    const fetchSensors = async () => {
        try {
            const { data } = await api.get('/sensors');
            setSensors(data);
            if (data.length > 0 && !selectedSensorId) {
                setSelectedSensorId(data[0].sensor_id);
            }
        } catch (err) {
            console.error(err);
        }
    };

    const fetchHistory = async (id) => {
        try {
            const { data } = await api.get(`/sensors/${id}/readings?limit=20`);
            setHistory(data.reverse()); // Reverse for chronological order
        } catch (err) {
            console.error(err);
        }
    };

    // Aggregations for Pie Chart
    const statusData = [
        { name: 'Normal', value: sensors.filter(s => s.alert_status === 'Normal').length },
        { name: 'Warning', value: sensors.filter(s => s.alert_status === 'Warning').length },
        { name: 'Fire Risk', value: sensors.filter(s => s.alert_status === 'Fire Risk').length },
    ];
    const COLORS = ['#4caf50', '#ff9800', '#d32f2f'];

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4" fontWeight="bold">Analytics</Typography>
                <FormControl sx={{ minWidth: 200 }}>
                    <InputLabel>Select Sensor</InputLabel>
                    <Select
                        value={selectedSensorId}
                        label="Select Sensor"
                        onChange={(e) => setSelectedSensorId(e.target.value)}
                    >
                        {sensors.map(s => (
                            <MenuItem key={s.sensor_id} value={s.sensor_id}>{s.sensor_id}</MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </Box>

            <Grid container spacing={3}>
                {/* Line Chart */}
                <Grid item xs={12} md={8}>
                    <Paper sx={{ p: 3, height: 400 }}>
                        <Typography variant="h6" mb={2}>Trends: {selectedSensorId}</Typography>
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={history}>
                                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                <XAxis dataKey="timestamp" tickFormatter={(t) => new Date(t).toLocaleTimeString()} />
                                <YAxis />
                                <Tooltip labelFormatter={(t) => new Date(t).toLocaleString()} />
                                <Legend />
                                <Line type="monotone" dataKey="temperature" stroke="#2e7d32" strokeWidth={2} name="Temp (°C)" dot={false} />
                                <Line type="monotone" dataKey="humidity" stroke="#2196f3" strokeWidth={2} name="Humidity (%)" dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>

                {/* Pie Chart */}
                <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 3, height: 400, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <Typography variant="h6" mb={2}>System Status Distribution</Typography>
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={statusData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {statusData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>

                {/* Bar Chart */}
                <Grid item xs={12}>
                    <Paper sx={{ p: 3, height: 400 }}>
                        <Typography variant="h6" mb={2}>Sensor Comparison (Temperature)</Typography>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={sensors}>
                                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                                <XAxis dataKey="sensor_id" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="temperature" fill="#ff9800" name="Temperature" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default AnalyticsPage;
