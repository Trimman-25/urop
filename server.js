require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const bodyParser = require('body-parser');
const connectDB = require('./database');
const sensorsRouter = require('./routes/sensors');
const geofencesRouter = require('./routes/geofences');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // Adjust for production
        methods: ["GET", "POST"]
    }
});

// Connect to Database
// connectDB(); // Disabled for pure mock mode
console.log('Running in Mock Mode (MongoDB disconnected)');

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Socket.IO Middleware to pass 'io' to routes
app.use((req, res, next) => {
    req.io = io;
    next();
});

// Routes
app.use('/api/sensors', sensorsRouter);
app.use('/api/geofences', geofencesRouter);

// Socket.IO Connection
io.on('connection', (socket) => {
    console.log('New client connected', socket.id);

    socket.on('disconnect', () => {
        console.log('Client disconnected', socket.id);
    });
});

const PORT = process.env.PORT || 5001;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
