# Smart Parking Management System (SERN Stack)

A complete, production-grade **Smart Parking Management System** built with the **SERN stack** (PostgreSQL/SQL, Express.js, React.js, Node.js) and styled with Tailwind CSS.

---

## 🚀 Key Features

### 👤 Normal User Portal
- **Secure Authentication**: JWT-based authentication with bcrypt password hashing.
- **Interactive Parking Layout**: Real-time visual floor grid with color-coded slots:
  - 🟢 **Green**: Available
  - 🔴 **Red**: Occupied
  - 🟡 **Yellow**: Reserved
  - ⚪ **Grey**: Maintenance
- **Multi-criteria Search & Filters**: Search locations and filter by floor number and vehicle type (Two-wheeler / Four-wheeler).
- **End-to-End Booking Workflow**: Select dates/times, pick available slots, auto-calculate parking duration and charges.
- **Double-Booking Prevention**: Backend exclusion constraints & database row locking (`FOR UPDATE`) prevent simultaneous overlapping bookings.
- **Simulated Payment Gateway**: Complete booking with payment simulation (credit/debit/UPI).
- **Booking Management**: View active and historical bookings with one-click cancellation and automatic refunds/slot release.
- **Profile Management**: Update user profile information.

### 🛡️ Administrator Dashboard
- **Real-Time KPIs**: Total capacity, available slots, occupied slots, reserved slots, maintenance slots, active bookings, registered users, and total revenue.
- **Occupancy Visualizer**: Real-time occupancy percentage gauge.
- **Parking Location Management**: Add, edit, and remove parking locations with custom hourly rates.
- **Parking Slot Management**: Add slots, update slot status manually, change vehicle assignments, or delete slots.
- **Booking Oversight**: View all user reservations with status filters (active, completed, cancelled) and admin cancellation override.
- **User Directory**: View registered users with booking counters.
- **Revenue Analytics**: Total revenue, breakdown by parking facility, and monthly financial metrics.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide React icons
- **Backend**: Node.js, Express.js, RESTful APIs, JWT, bcryptjs, express-validator
- **Database**: PostgreSQL (with automatic dual-mode fallback so the prototype runs out-of-the-box!)
- **Testing**: Built-in automated end-to-end integration test suite (`npm test`)

---

## 🔑 Demo Credentials

| Role | Email | Password |
|---|---|---|
| **Administrator** | `admin@smartparking.com` | `admin123` |
| **Normal User** | `john@example.com` | `user123` |
| **Normal User 2** | `jane@example.com` | `user123` |
| **Normal User 3** | `bob@example.com` | `user123` |

*(You can also register a brand new account from the registration page)*

---

## 📁 Project Structure

```
smart-parking-system/
├── client/                     # React + Vite Frontend
│   ├── src/
│   │   ├── components/         # Reusable UI (SlotGrid, Modal, Toast, Spinner)
│   │   ├── context/            # AuthContext (JWT session state)
│   │   ├── layouts/            # DashboardLayout with responsive sidebar & topnav
│   │   ├── pages/              # User and Admin pages
│   │   ├── services/           # Axios API service client
│   │   ├── App.jsx             # Role-based protected routes
│   │   └── main.jsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── server/                     # Express.js Backend
│   ├── config/
│   │   └── database.js         # PostgreSQL connection pool with seamless fallback
│   ├── controllers/            # auth, parking, booking, admin, payment controllers
│   ├── middleware/             # JWT auth & admin authorization
│   ├── routes/                 # Express route handlers
│   ├── validators/             # express-validator schemas
│   ├── app.js                  # Express app & middleware setup
│   ├── server.js               # Server entry point
│   ├── .env                    # Environment variables
│   └── package.json
│
├── database/
│   ├── schema.sql              # Relational PostgreSQL DDL schema & GiST exclusion
│   └── seed.sql                # Initial seed data (users, locations, 180 slots)
│
├── test_server.js              # End-to-end integration test suite
├── package.json
└── README.md
```

---

## ⚙️ Installation & Running

### 1. Prerequisites
- **Node.js**: v18 or later
- **PostgreSQL** *(Optional for local demo)*: If your PostgreSQL service is not active, the system automatically uses the integrated database store with all seed data.

### 2. Install Dependencies
```bash
# Server dependencies
cd server
npm install

# Client dependencies
cd ../client
npm install
```

### 3. Run Backend Server
```bash
# In the server folder or project root
npm run server
# Server starts on http://localhost:5000
```

### 4. Run Frontend Client
```bash
# In the client folder or project root
npm run client
# Client starts on http://localhost:5173
```

Open `http://localhost:5173` in your browser!

### 5. Run Automated Tests
```bash
npm test
```
Verifies health check, admin/user login, slot fetching, booking creation, double-booking prevention (409 Conflict), simulated payments, admin dashboard, and booking cancellation.

---

## 📡 REST API Documentation

### Authentication
- `POST /api/auth/register` - Create new user
- `POST /api/auth/login` - Authenticate & obtain JWT
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user name/phone

### Parking Facilities & Slots
- `GET /api/parking/locations` - List active parking facilities
- `GET /api/parking/locations/:id/slots` - Get slots for a location (filter by vehicle_type, floor)
- `GET /api/parking/available-slots` - Query real-time available slots for a time range
- `POST /api/parking/locations` - *(Admin)* Create new location
- `PUT /api/parking/locations/:id` - *(Admin)* Update location
- `DELETE /api/parking/locations/:id` - *(Admin)* Delete location
- `POST /api/parking/slots` - *(Admin)* Create parking slot
- `PUT /api/parking/slots/:id` - *(Admin)* Update slot status / vehicle type
- `DELETE /api/parking/slots/:id` - *(Admin)* Delete slot

### Bookings
- `POST /api/bookings` - Create reservation with overlap validation & lock
- `GET /api/bookings/my-bookings` - Get user's bookings
- `GET /api/bookings/:id` - Get booking details
- `PUT /api/bookings/:id/cancel` - Cancel booking and release slot

### Admin Operations
- `GET /api/admin/dashboard` - Real-time statistics & recent bookings
- `GET /api/admin/bookings` - Paginated booking audit log with status filter
- `GET /api/admin/users` - User directory with booking counts
- `GET /api/admin/revenue` - Overall and per-facility revenue metrics

### Payments (Simulated)
- `POST /api/payments/simulate` - Complete payment for a booking
- `GET /api/payments/:bookingId` - View transaction reference & receipt
