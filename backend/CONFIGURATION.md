# Backend Configuration

The LostLink backend uses environment variables to configure its database connection, authentication, and server settings.

## Environment Variables

### MONGODB_URI
The connection string used to connect the backend to the MongoDB database.

### JWT_SECRET
A secret key used to sign and verify JSON Web Tokens (JWT) for secure user authentication.

### PORT
Specifies the port on which the backend server runs. The example configuration uses port 3000.

## Setup

Copy the `.env.example` file to a new `.env` file and replace the placeholder values with your own configuration.

## Security

Never share or commit real passwords, database credentials, or secret keys to GitHub. Keep sensitive values in the local `.env` file.
