# File Cloud Server System

File Cloud Server System — a minimal Node.js server and client pair that lets clients (e.g., "restaurant-01") connect via Socket.IO and stream a local file to the server on request. The server exposes simple HTTP endpoints for health checks, listing connected clients, and initiating a file download from a specific connected client. Downloaded files are saved to the server's downloads directory.

## Installation & Usage

### **Pre-requisites**
- Node.js (v16+ recommended) and npm installed.
- On Windows, use PowerShell (examples below use PowerShell).
- The repo already contains server and clients folders with start scripts.

1. **Clone the repository / Download zip & Extract** ( https://github.com/zarulfariman/filecloudserversystem )

2. **Create the sample file to be served by a client**

- On Windows PowerShell, create a 100 MiB file named file_to_download.txt in your user profile directory by running the lines below :- 

    > $path = Join-Path $env:USERPROFILE 'file_to_download.txt'
<br />$size = 100 * 1024 * 1024     # 100 MiB
<br />$bytes = New-Object byte[] $size
<br />[System.IO.File]::WriteAllBytes($path, $bytes)

- Check whether the files exist in your directory, %USERPROFILE%\file_to_download.txt
    - Eg. : "C:\Users\User1\file_to_download.txt"


### **Usage**

All the actions below were done through Visual Studio Code, Personal Browser & The Windows Powershell.

1. **Start the server:**

- Open a terminal in server/ directory and install dependencies, run the server.js :-

> cd "D:\Program Files\noderelatedfiles\filecloudserversystem\clients" -- Path example on my directory
<br /> npm install
<br /> node server.js

- Refer to the output in the terminal, this should mean the server is now up and running. 

2. **Start a client or multiple clients:**

- Open another terminal in clients/ directory. Install dependencies and run the client. The default client ID is "restaurant-01", but you can pass a different ID as the first argument.

> cd "D:\Program Files\noderelatedfiles\filecloudserversystem\clients" -- Path example on my directory
<br /> npm install
<br /> node client.js restaurant-01
<br /> node client.js shop-01

- Refer to the output in the terminal, this should mean the client(s) are now connected to the server

3. **Useful endpoints (open in your personal browser or you can use curl)**

You can use the API endpoints below to check the current state of the running system :-

- Basic route — health check (browser): http://localhost:3000/
    - This will return JSON: { message: 'File Cloud Server is running' }

- List connected clients (browser or API): http://localhost:3000/api/clients
    - This will return JSON: { clients: [ 'restaurant-01', ... ] }


4. **Now, we're moving onto the main functionality of the system. The command below allows the server to initiate the file download from the client.**

- Initiate a file download from a client (HTTP POST):
    - Example using PowerShell, run this curl.exe line below to initiate the file request to client "restaurant-01":-
    - > curl.exe -X POST http://localhost:3000/api/download/restaurant-01

-  This will emit 'request_file' to the specified client. The client will then stream the file in chunks via 'file_data' events; the server appends chunks into server/downloads/restaurant-01_file.txt.
- Once completed, the file .txt should appear inside the directory **"...\filecloudserversystem\server\downloads"**


### **Completion Summary**

- Server start script: server/npm start -> runs node server.js (listens on port 3000 by default).
- Client start script: clients/npm start -> runs node client.js (default clientId "restaurant-01", or pass arg).
- File to create: %USERPROFILE%\file_to_download.txt (Windows) or ~/file_to_download.txt (Unix).
- Check server endpoints: http://localhost:3000/ and http://localhost:3000/api/clients
- Trigger download (PowerShell): curl.exe -X POST http://localhost:3000/api/download/restaurant-01