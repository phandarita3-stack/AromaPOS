# Live Delivery Tracking System

Full-stack real-time delivery tracking application using **React + Vite + Tailwind CSS + Leaflet (OpenStreetMap)**, **Node.js + Express + Socket.IO**, and **PostgreSQL**, with bilingual **English & Khmer** UI.

---

## 1. Folder Structure

```text
live-delivery-tracking/
├── README.md
├── docker-compose.yml
├── .gitignore
├── database/
│   ├── schema.sql                    # PostgreSQL tables, indexes & trigger
│   └── seed.sql                      # Sample store, admin, drivers, and orders
├── deploy/
│   ├── nginx.conf                    # Reverse proxy for SPA + REST + Socket.IO WebSockets
│   └── ecosystem.config.cjs          # PM2 configuration for VPS Node process
├── backend/
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       ├── server.js                 # Express + HTTP + Socket.IO entrypoint
│       ├── config/
│       │   ├── env.js                # Environment variable validation
│       │   └── db.js                 # PostgreSQL connection pool
│       ├── middleware/
│       │   └── auth.js               # JWT auth, role guards, timing-safe token check
│       ├── services/
│       │   ├── trackingService.js    # Haversine distance, ETA, OSRM proxy, privacy filter
│       │   └── socketService.js      # Per-order rooms (order:<id>), admin & driver rooms
│       ├── routes/
│       │   ├── authRoutes.js         # POST /api/auth/login, GET /api/auth/me
│       │   ├── driverRoutes.js       # POST /api/driver/location, GET /api/driver/orders, PATCH status
│       │   ├── orderRoutes.js        # GET /api/track/:orderId, GET route, POST /api/orders
│       │   └── adminRoutes.js        # GET /api/admin/overview, POST assign, PATCH status
│       └── utils/
│           └── seedRunner.js         # Applies database/schema.sql + database/seed.sql
├── frontend/
│   ├── .env.example
│   ├── Dockerfile
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                   # Routes: /, /track/:orderId, /driver, /admin
│       ├── index.css                 # Tailwind + Leaflet + pulse animation
│       ├── i18n/translations.jsx     # English & Khmer translations + toggle
│       ├── hooks/useAuthSession.js   # Shared JWT session hook
│       ├── components/
│       │   ├── AuthLoginCard.jsx     # Shared login form
│       │   └── StatusBadge.jsx       # Order status pill
│       ├── services/
│       │   ├── api.js                # REST API wrapper
│       │   └── socket.js             # Socket.IO client with auto-reconnect
│       ├── utils/geo.js              # Smooth requestAnimationFrame marker animation + icons
│       └── pages/
│           ├── HomePage.jsx
│           ├── CustomerTrackPage.jsx # /track/:orderId?token=...
│           ├── DriverPage.jsx        # /driver (mobile-friendly watchPosition every 5s)
│           └── AdminDashboardPage.jsx# /admin (live fleet map + dispatch)
└── simulator/
    ├── package.json
    └── simulate-driver.js            # Moves a driver along a route without a real phone
```

---

## 2. Database Schema (`database/schema.sql`)

- **`stores`**: Store pickup address & coordinates (`lat`, `lng`).
- **`users`**: Staff accounts (`ADMIN`, `DRIVER`), hashed passwords, photo, phone, vehicle metadata, and latest `current_lat` / `current_lng` / `last_location_at`.
- **`orders`**: Delivery orders with `tracking_token`, customer destination (`customer_lat`, `customer_lng`), `driver_id`, and 5-step status (`ORDER_PLACED` → `PREPARING` → `PICKED_UP` → `ON_THE_WAY` → `DELIVERED`).
- **`driver_locations`**: Append-only GPS breadcrumb history (`driver_id`, `order_id`, `lat`, `lng`, `heading`, `speed_kmh`, `recorded_at`).

---

## 3. Security & Privacy Rules Implemented

- **Order Room Isolation**: Customer sockets must verify both `orderId` and `token` (timing-safe comparison) before joining `order:<orderId>`. Location updates only broadcast to that specific room.
- **Driver Authentication**: `POST /api/driver/location` requires a valid `DRIVER` JWT and prevents submitting coordinates for another driver ID.
- **Stop Tracking After Delivery**: Once an order is `DELIVERED`, the backend omits `driverLocation` from `GET /api/track/:orderId`, stops broadcasting coordinates to that order room, evacuates sockets from the room, and the customer UI removes the driver marker and route polyline.
- **No Frontend Secrets**: `JWT_SECRET`, `DATABASE_URL`, and `OSRM_API_URL` remain strictly in `backend/.env`.

---

## 4. Local Installation & Run Instructions

### Prerequisites
- Node.js 20+ (tested on Node v24)
- PostgreSQL 14+

### Step 1: Create Database & Environment Files
Create a PostgreSQL database named `live_delivery_tracking`:
```sql
CREATE DATABASE live_delivery_tracking;
```

Copy `.env.example` to `.env` in both `backend/` and `frontend/`:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
Update `DATABASE_URL` and `JWT_SECRET` in `backend/.env` to match your local PostgreSQL credentials.

### Step 2: Install Dependencies & Initialize Database
```bash
cd backend
npm install
npm run db:init
npm run dev
```

In a second terminal, start the frontend:
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

### Demo Accounts (from `database/seed.sql`)
- **Admin**: `admin@aroma.com` / `password123`
- **Driver 1**: `sokha@aroma.com` / `password123`
- **Driver 2**: `visal@aroma.com` / `password123`
- **Customer Tracking Link**: `http://localhost:5173/track/ord-1001?token=tok-ord1001-secure-track`

---

## 5. Testing Without a Real Driver (Route Simulator)

1. Open the customer tracking page in your browser:
   `http://localhost:5173/track/ord-1001?token=tok-ord1001-secure-track`
2. Open the admin dashboard in another tab (`http://localhost:5173/admin`) and sign in as `admin@aroma.com`.
3. Run the simulator script:
```bash
cd simulator
node simulate-driver.js
```
Optional flags:
- `node simulate-driver.js --fast` (updates every 1.5s instead of 5s)
- `node simulate-driver.js --complete` (automatically marks the order `DELIVERED` when reaching the destination)

---

## 6. Deploying to a VPS

### Option A: Docker Compose (Recommended)
1. Copy `live-delivery-tracking/` to your VPS (e.g. `/opt/live-delivery-tracking`).
2. Create a `.env` file next to `docker-compose.yml`:
   ```env
   POSTGRES_PASSWORD=strong_db_password_here
   JWT_SECRET=long_random_64_char_secret_here
   CORS_ORIGIN=https://your-domain.com
   ```
3. Build and start the stack:
   ```bash
   docker compose up -d --build
   ```
   This starts PostgreSQL (auto-applies `schema.sql` and `seed.sql`), the Node.js API + Socket.IO server, the built React static bundle, and Nginx reverse proxy on port `80`. Add Certbot / Cloudflare SSL in front for HTTPS (required for browser `navigator.geolocation` on mobile devices!).

### Option B: PM2 + Nginx on Ubuntu VPS
1. Install Node.js 20+, PostgreSQL, Nginx, and PM2 (`npm i -g pm2`).
2. Run `cd backend && npm ci --omit=dev && npm run db:init`.
3. Build frontend: `cd frontend && npm ci && npm run build`.
4. Serve `frontend/dist` with Nginx and proxy `/api/` + `/socket.io/` to `127.0.0.1:5000` (see `deploy/nginx.conf`).
5. Start backend with PM2: `pm2 start deploy/ecosystem.config.cjs && pm2 save`.
