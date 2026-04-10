const express = require('express');
const router = express.Router();
const { getAlertStatus } = require('../utils/alertLogic');
// const mongoose = require('mongoose'); // Disabled

// In-memory store
let memorySensors = [];
let memoryReadings = [];

// Helper to check DB status - ALWAYS FALSE in this mode
const isDBConnected = () => false;

// Pre-populate Mock Data
const populateMockData = () => {
    const baseLat = 40.7128;
    const baseLng = -74.0060;

    for (let i = 0; i < 20; i++) {
        const id = `SENSOR_${String(i + 1).padStart(3, '0')}`;
        const lat = baseLat + (Math.random() - 0.5) * 0.15;
        const lng = baseLng + (Math.random() - 0.5) * 0.15;
        const temp = 20 + Math.random() * 30;
        const smoke = Math.random() * 40;
        const audio = Math.random() * 60; // Normal noise
        const gas = Math.random() * 30;

        let alert = 'Normal';

        // Inject specific scenarios
        if (i === 5) { alert = 'Tree Poaching'; audio.current = 95; } // Poacher
        if (i === 8) { alert = 'Smoke Detected'; smoke.current = 65; } // Early fire

        const sensor = {
            sensor_id: id,
            latitude: lat,
            longitude: lng,
            temperature: parseFloat(temp.toFixed(1)),
            humidity: parseFloat((40 + Math.random() * 40).toFixed(1)),
            smoke: parseFloat(smoke.toFixed(1)),
            gas: parseFloat(gas.toFixed(1)),
            audio: i === 5 ? 95 : parseFloat(audio.toFixed(1)), // Add Audio
            alert_status: getAlertStatus(temp, smoke, gas, i === 5 ? 95 : audio),
            timestamp: new Date()
        };

        memorySensors.push(sensor);
        memoryReadings.push(sensor);
    }
    console.log(`Mock Data Populated: ${memorySensors.length} sensors`);
};

populateMockData();

// GET all sensors (latest state)
router.get('/', async (req, res) => {
    try {
        if (isDBConnected()) {
            const sensors = await Sensor.find();
            res.json(sensors);
        } else {
            res.json(memorySensors);
        }
    } catch (err) {
        console.error("DB Error, valid fallback:", err.message);
        res.json(memorySensors);
    }
});

// GET all alerts (readings with abnormal status)
router.get('/alerts', async (req, res) => {
    try {
        if (isDBConnected()) {
            const alerts = await Reading.find({ alert_status: { $ne: 'Normal' } })
                .sort({ timestamp: -1 })
                .limit(100);
            res.json(alerts);
        } else {
            const alerts = memorySensors.filter(s => s.alert_status !== 'Normal');
            res.json(alerts);
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET specific sensor
router.get('/:id', async (req, res) => {
    try {
        const sensor = await Sensor.findOne({ sensor_id: req.params.id });
        if (!sensor) return res.status(404).json({ message: 'Sensor not found' });
        res.json(sensor);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// GET historical readings
router.get('/:id/readings', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 100;
        if (isDBConnected()) {
            const readings = await Reading.find({ sensor_id: req.params.id })
                .sort({ timestamp: -1 })
                .limit(limit);
            res.json(readings);
        } else {
            // Mock history
            const history = memoryReadings
                .filter(r => r.sensor_id === req.params.id)
                .reverse() // Sort desc
                .slice(0, limit);

            // If empty (because simulate-data just overwrites), generate fake history on fly
            if (history.length === 0) {
                const generated = [];
                for (let k = 0; k < 10; k++) {
                    generated.push({ ...memorySensors.find(s => s.sensor_id === req.params.id), timestamp: new Date(Date.now() - k * 60000) });
                }
                res.json(generated);
            } else {
                res.json(history);
            }
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// POST new reading
router.post('/', async (req, res) => {
    const { sensor_id, latitude, longitude, temperature, humidity, smoke, gas } = req.body;
    const alert_status = getAlertStatus(temperature, smoke, gas);

    try {
        // Upsert Sensor (current state)
        const updatedSensor = await Sensor.findOneAndUpdate(
            { sensor_id },
            {
                sensor_id, latitude, longitude, temperature, humidity, smoke, gas,
                alert_status, timestamp: new Date()
            },
            { upsert: true, new: true }
        );

        // Create Reading (history)
        await Reading.create({
            sensor_id, latitude, longitude, temperature, humidity, smoke, gas,
            alert_status, timestamp: new Date()
        });

        // Emit real-time update
        if (req.io) {
            req.io.emit('sensorUpdate', updatedSensor);
        }

        res.status(201).json(updatedSensor);
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
});

// POST generate simulated data
router.post('/simulate-data', async (req, res) => {
    const count = req.body.count || 10;
    const baseLat = 40.7128;
    const baseLng = -74.0060;

    const createdSensors = [];

    try {
        for (let i = 0; i < count; i++) {
            const id = `SENSOR_${String(i + 1).padStart(3, '0')}`;
            const lat = baseLat + (Math.random() - 0.5) * 0.1;
            const lng = baseLng + (Math.random() - 0.5) * 0.1;
            const temp = 20 + Math.random() * 50; // 20-70 range
            const humidity = 30 + Math.random() * 60;
            const smoke = Math.random() * 100;
            const gas = Math.random() * 100;
            const alert_status = getAlertStatus(temp, smoke, gas);

            // Upsert Sensor
            const sensorData = {
                sensor_id: id,
                latitude: lat,
                longitude: lng,
                temperature: parseFloat(temp.toFixed(1)),
                humidity: parseFloat(humidity.toFixed(1)),
                smoke: parseFloat(smoke.toFixed(1)),
                gas: parseFloat(gas.toFixed(1)),
                alert_status,
                timestamp: new Date()
            };

            let savedSensor = sensorData;

            if (isDBConnected()) {
                savedSensor = await Sensor.findOneAndUpdate(
                    { sensor_id: id },
                    sensorData,
                    { upsert: true, new: true }
                );
                await Reading.create(sensorData);
            } else {
                // Update memory store
                const idx = memorySensors.findIndex(s => s.sensor_id === id);
                if (idx !== -1) memorySensors[idx] = sensorData;
                else memorySensors.push(sensorData);

                memoryReadings.push(sensorData);
                // Keep memory readings check
                if (memoryReadings.length > 1000) memoryReadings.shift();
            }

            createdSensors.push(savedSensor);

            if (req.io) {
                req.io.emit('sensorUpdate', savedSensor);
            }
        }

        res.json({ message: `Simulated ${count} sensors`, sensors: createdSensors });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
