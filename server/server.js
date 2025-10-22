/* This is the main server file for the File Cloud Server System 

-- Simple server that manages client connections and contains API endpoints 
for testing server is running, list connected clients, & initiating file downloads

server/server.js */

/* Required modules */
const express = require('express');
const http = require('http');
const socketIO = require('socket.io');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

/* Initialize Express app and HTTP server */
const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
    cors: {
        origin: "*", // Allow all origins for simplicity
        methods: ["GET", "POST"]
    }
});

/* Middleware */
app.use(cors()); 
app.use(express.json()); // Enabling JSON body parsing


/* Store connected clients */
const connectedClients = new Map();


/* Create downloads directory if it doesn't exist */
const downloadsDir = path.join(__dirname, 'downloads');
if (!fs.existsSync(downloadsDir)) {
    fs.mkdirSync(downloadsDir);
}

/* Basic route to test server ( http://localhost:3000/ on browser ) */
app.get('/', (req, res) => {
    res.json({ message: 'File Cloud Server is running' });
});

/* API endpoint to list connected clients ( http://localhost:3000/api/clients on browser ) */
app.get('/api/clients', (req, res) => {
    const clients = Array.from(connectedClients.keys());
    res.json({ clients });
});

/* API endpoint to initiate file download from a specific client */
app.post('/api/download/:clientId', (req, res) => {
    // 1. Find the client by ID
    const clientId = req.params.clientId;
    const client = connectedClients.get(clientId);

    // 2. If client not found, return error
    if (!client) {
        return res.status(404).json({ error: 'Client not found' });
    }

    // 3. Request file from client
    client.socket.emit('request_file');
    res.json({ message: `File download requested from client ${clientId}` });
});

/* Socket.IO connection handling */
io.on('connection', (socket) => {
    console.log('A client connected...');
    
    // 1. Client sends their ID upon connection.
    socket.on('client_connected', (clientId) => {
        console.log(`Client identified as: ${clientId}`);
        connectedClients.set(clientId, {
            socket: socket,
            connected: true
        });
        // Acknowledgment to client
        socket.emit('connected_ack', { message: 'Connected' });
    });

    // 2. Handle file data from client
    socket.on('file_data', (data) => {
        // Find client ID for this socket
        let clientId;
        for (const [id, client] of connectedClients.entries()) {
            if (client.socket === socket) {
                clientId = id;
                break;
            }
        }
        if (!clientId) return;

        // Save the file chunk
        const filePath = path.join(downloadsDir, `${clientId}_file.txt`);
        fs.appendFileSync(filePath, data);
        console.log(`Received and saved file chunk from ${clientId}`);
    });

    // 3. Handle file transfer completion
    socket.on('file_transfer_complete', () => {
        console.log('File transfer completed');
    });

    // 4. Handle disconnection
    socket.on('disconnect', () => {
        // Find and remove disconnected client
        for (const [clientId, client] of connectedClients.entries()) {
            if (client.socket === socket) {
                connectedClients.delete(clientId);
                console.log(`Client disconnected: ${clientId}`);
                break;
            }
        }
    });
});

/* Start server */
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});