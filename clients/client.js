/* This is the client file for the File Cloud Server System

-- Simple client that connects to the central server, identifies itself, 
and streams a local file when requested

clients/client.js */

'use strict';

// Required modules
const io = require('socket.io-client');
const fs = require('fs');
const os = require('os');
const path = require('path');

const SERVER_URL = process.env.SERVER_URL || 'http://localhost:3000';
const CLIENT_ID = /*process.env.CLIENT_ID ||*/ process.argv[2] || 'restaurant-01';
const CHUNK_SIZE = parseInt(process.env.CHUNK_SIZE, 10) || 64 * 1024; // 64KB

// Connect to server
const socket = io(SERVER_URL, {
    reconnectionAttempts: 5,
    timeout: 5000
});

// Listen for connection, emit client ID
socket.on('connect', () => {
    console.log(`Connected to server, sending client id: ${CLIENT_ID}`);
    socket.emit('client_connected', CLIENT_ID);
});

// Handle acknowledgment from server
socket.on('connected_ack', (msg) => {
    console.log('Server acknowledged connection:', msg.message);
});

// Handle disconnection
socket.on('disconnect', (reason) => {
    console.log('Disconnected from server:', reason);
});

// Listen for file request from server
socket.on('request_file', async () => {
    console.log('Server requested file. Starting streaming...');
    
    // We stream a file located in the user's home directory named 'file_to_download.txt'
    const home = os.homedir();
    const filePath = path.join(home, 'file_to_download.txt');

    // Check if file exists
    if (!fs.existsSync(filePath)) {
        console.error(`File not found at ${filePath}`);
        socket.emit('file_transfer_error', { message: 'File not found' });
        return;
    }

    // Stream file in chunks
    const readStream = fs.createReadStream(filePath, { highWaterMark: CHUNK_SIZE });

    readStream.on('data', (chunk) => {
        // Send chunk as binary
        socket.emit('file_data', chunk);
    });

    readStream.on('end', () => {
        console.log('File streaming complete.');
        socket.emit('file_transfer_complete');
    });

    readStream.on('error', (err) => {
        console.error('Error reading file:', err);
        socket.emit('file_transfer_error', { message: String(err) });
    });
});

// Keep process alive
process.on('SIGINT', () => {
    console.log('Client shutting down');
    socket.disconnect();
    process.exit(0);
});
