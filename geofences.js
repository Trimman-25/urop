const express = require('express');
const router = express.Router();
// const Geofence = require('../models/Geofence');

// In-memory store
let memoryGeofences = [
    { _id: 'mock1', name: 'Central Park Safe Zone', type: 'circle', center: [40.7829, -73.9654], radius: 800, hazardType: 'Restricted Area' },
    { _id: 'mock2', name: 'Industrial Sector', type: 'polygon', points: [[40.71, -74.00], [40.72, -74.01], [40.72, -73.99]], hazardType: 'Fire Risk' }
];

// GET all geofences
router.get('/', async (req, res) => {
    res.json(memoryGeofences);
});

// POST create geofence
router.post('/', async (req, res) => {
    try {
        const newGeofence = {
            _id: Date.now().toString(),
            ...req.body,
            createdAt: new Date()
        };
        memoryGeofences.push(newGeofence);
        res.status(201).json(newGeofence);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// DELETE geofence
router.delete('/:id', async (req, res) => {
    try {
        memoryGeofences = memoryGeofences.filter(g => g._id !== req.params.id);
        res.json({ message: 'Geofence deleted' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
