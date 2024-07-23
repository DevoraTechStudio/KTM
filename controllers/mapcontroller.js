const express = require('express');
const http = require('http');
const socketIo = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const PORT = process.env.PORT || 3000;

// Serve static files from the 'public' directory
app.use(express.static(__dirname + '/public'));

// Simulated location data
let bikeLocation = { lat: 21.1702, lng: 72.8311 };

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('A user connected');

  // Send initial location data
  socket.emit('initialLocation', bikeLocation);

  // Simulate updating bike location every 5 seconds
  setInterval(() => {
    bikeLocation.lat += (Math.random() - 0.005) * 0.01;
    bikeLocation.lng += (Math.random() - 0.005) * 0.01;

    // Emit updated location to all clients
    io.emit('locationUpdate', bikeLocation);
  }, 5000);

  socket.on('disconnect', () => {
    console.log('User disconnected');
  });
});

server.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
