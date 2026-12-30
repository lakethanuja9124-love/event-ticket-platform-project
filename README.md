# Gatherly — Event Management & Ticket Booking Platform

A full-stack MERN application for discovering events, managing event listings, booking tickets and issuing QR-based digital admission passes. Built as an advanced portfolio / college project starter.

## Features

### Attendees
- Register and sign in with JWT authentication.
- Browse published upcoming events.
- Search by keyword and filter by category or city.
- Sort by date or ticket price.
- View event details, venue, schedule, capacity and availability.
- Book 1–10 tickets per booking.
- View booking history and digital ticket with QR code.
- Cancel eligible bookings; seat inventory is returned.
- Check in tickets from the organizer check-in screen.

### Organizers
- Organizer role-based dashboard.
- Create, edit, publish, draft or cancel events.
- Track event count, ticket sales, bookings and demo revenue.
- View event capacity and booked ticket counts.
- Delete events only when they have no bookings.

### Platform / engineering
- React + Vite frontend; Express + Node.js REST API.
- MongoDB + Mongoose data models and indexes.
- Password hashing with bcrypt; JWT authentication.
- Role-based route protection and ownership checks.
- Zod request validation, Helmet security headers, CORS and rate limiting.
- QR-code ticket generation and organizer check-in API.
- Atomic seat reservation using a MongoDB transaction.
- Responsive UI for desktop and mobile.

## Tech stack

- Frontend: React 18, Vite, React Router, Axios, Lucide React, qrcode.react
- Backend: Node.js, Express, Mongoose, MongoDB, JWT, bcryptjs, Zod, QRCode
- Database: MongoDB (local or Atlas)

## Requirements

- Node.js 18.18+ (Node 20 LTS recommended)
- npm
- MongoDB local service or MongoDB Atlas connection string

## Setup

1. Extract the ZIP and open a terminal in the project root.
2. Install the root helper package and app dependencies:

```bash
npm install
npm run install:all
```

3. Create the backend environment file:

```bash
cd server
cp .env.example .env
```

On Windows PowerShell use `Copy-Item .env.example .env`.

4. Edit `server/.env` and set a strong `JWT_SECRET` and your MongoDB connection string.

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/event_ticket_platform
JWT_SECRET=use_a_long_random_secret_here
CLIENT_URL=http://localhost:5173
```

5. From the project root, seed demo events:

```bash
npm run seed --prefix server
```

6. Start both frontend and backend from the project root:

```bash
npm run dev
```

7. Open **http://localhost:5173**. API health check: **http://localhost:5000/api/health**.

## Demo organizer account

After running the seed command:

- Email: `organizer@demo.com`
- Password: `Organizer123!`

Change or remove this demo account before deploying publicly. Regular attendees can register from the UI. New users can choose the Organizer role during registration for this demo build.

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register user / organizer |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | Signed in | Current profile |
| GET | `/api/events` | Public | Search and list events |
| GET | `/api/events/:id` | Public | Event details |
| POST | `/api/events` | Organizer/Admin | Create event |
| PATCH | `/api/events/:id` | Owner/Admin | Update event |
| DELETE | `/api/events/:id` | Owner/Admin | Delete event if no bookings |
| GET | `/api/events/mine` | Organizer/Admin | Organizer's events |
| GET | `/api/events/stats` | Organizer/Admin | Organizer statistics |
| POST | `/api/bookings/:eventId` | Signed in | Book tickets |
| GET | `/api/bookings/mine` | Signed in | Booking history |
| GET | `/api/bookings/ticket/:code` | Owner/Organizer/Admin | Digital ticket + QR payload |
| PATCH | `/api/bookings/ticket/:code/cancel` | Booking owner | Cancel booking |
| PATCH | `/api/bookings/ticket/:code/checkin` | Organizer/Admin | Mark ticket checked in |

## Important demo limitations

- **Payments are simulated.** The booking API marks a paid ticket as demo-paid; no money is charged. Before production, integrate a payment gateway (for example, Razorpay or Stripe), verify payment signatures on the server, and confirm bookings only after verified payment webhooks.
- QR ticket scanning UI is not included yet. The backend check-in endpoint is provided; build a camera scanner and validate the ticket code against that endpoint for a production check-in workflow.
- Email confirmations, password reset, image upload, refunds through a payment provider, organizer verification, and production monitoring are extension points.
- MongoDB transactions require a replica set. MongoDB Atlas supports this; for local development configure a single-node replica set if transaction errors occur.
- The demo lets users choose the organizer role at registration. For a real service, organizer access should require approval by an administrator.

## Suggested next upgrades

1. Integrate Razorpay checkout and verified webhook handling.
2. Add QR camera scanning and check-in history.
3. Add event attendee export (CSV) and booking email notifications.
4. Add image upload using Cloudinary or S3.
5. Add pagination controls, saved events and reviews.
6. Add admin approval, audit logs and automated tests.

## Project structure

```text
event-ticket-platform/
├── client/
│   ├── public/
│   └── src/
│       ├── components/       # Navigation, cards, protected routes
│       ├── context/          # Authentication context
│       ├── pages/            # Home, events, auth, tickets, dashboard
│       ├── services/         # Axios API client
│       ├── main.jsx
│       └── styles.css
├── server/
│   ├── src/
│   │   ├── config/           # MongoDB connection
│   │   ├── controllers/      # Auth, event and booking logic
│   │   ├── middleware/       # JWT and role authorization
│   │   ├── models/           # User, Event, Booking schemas
│   │   ├── routes/           # REST endpoints
│   │   ├── utils/            # Async handler, booking code
│   │   ├── index.js
│   │   └── seed.js
│   └── .env.example
├── package.json
└── README.md
```

## License

MIT — see `LICENSE`.
