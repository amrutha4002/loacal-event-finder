# Local Event Finder

A community-focused geospatial event discovery platform built with the MERN stack.

## Tech Stack
- MongoDB (with 2dsphere index for spatial queries)
- Express.js (REST API, JWT auth)
- React.js (Vite, Tailwind CSS, Leaflet)
- Node.js

## Prerequisites
- Node.js (v16+)
- MongoDB server running locally (or URL in `.env`)

## Setup Instructions

### 1. Database Setup
Make sure your local MongoDB instance is running on `mongodb://127.0.0.1:27017`.
If you are using MongoDB Atlas, create a `.env` file in the `backend/` directory and add `MONGO_URI=your_connection_string`.

### 2. Backend Setup
```bash
cd backend
npm install
npm run dev # (requires nodemon, otherwise: node index.js)
```
The server will start on `http://localhost:5000`.

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
The application will be accessible at `http://localhost:5173`.

### 4. Seed Dummy Data
To easily test the platform, you can run the seed script to create initial admin, organizer, user accounts, and some events around London coordinates:
```bash
cd backend
node seed.js
```

**Seed Credentials (Password is `password123` for all):**
- **Admin**: `admin@test.com`
- **Organizer**: `organizer@test.com`
- **User**: `user@test.com`

---
## Roles & Features

### User
- Browse events with Map or List
- Filter by distance and category
- Click on an event to RSVP ("I am Interested")

### Organizer
- Sign up as Organizer (needs Admin approval to get "Verified Organizer" badge)
- Create Events using Map location clicker
- View all hosted events

### Admin
- Approve Verification Requests for pending organizers
- Remove any events violating community standards
