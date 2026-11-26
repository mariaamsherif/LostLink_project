# LostLink Backend

## Overview
The LostLink backend is the server-side part of the LostLink application. It is built using Node.js and Express and provides communication between the frontend and the database.

## Purpose
The backend handles application requests and supports the management of lost and found items. It also uses MongoDB through Mongoose to manage database operations.

## Installation and Setup

Make sure Node.js and npm are installed.

1. Open a terminal inside the backend folder.
2. Install the required dependencies:

```bash
npm install
```

3. Start the backend server:

```bash
npm start
```

The backend server will start using the `server.js` file.
## Health Check

The backend provides a health-check endpoint to verify that the server is running correctly.

- Method: GET
- Endpoint: /api/health

Expected response:

{"status":"ok"}

The endpoint returns HTTP status 200 when the server is running.