# StockPulse — Real-Time Stock Broker Dashboard

A full-stack, production-quality real-time stock broker dashboard with WebSocket-powered live price updates, JWT authentication, and per-user stock subscriptions.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + TypeScript + TailwindCSS |
| Backend | Node.js + Express + TypeScript |
| Real-Time | Socket.IO (WebSocket) |
| Database | MongoDB + Mongoose |
| Auth | JWT (JSON Web Tokens) |

---

## Project Structure

```
e:\Cupa Dashboard\
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/        # Reusable UI components
│   │   ├── pages/             # LoginPage, DashboardPage
│   │   ├── services/          # Axios API client
│   │   ├── sockets/           # Socket.IO client
│   │   ├── context/           # React auth context
│   │   └── types/             # Shared TypeScript interfaces
│   └── package.json
│
├── server/                    # Node.js backend
│   ├── src/
│   │   ├── config/            # Constants (SUPPORTED_STOCKS, base prices)
│   │   ├── controllers/       # Route handler logic
│   │   ├── middleware/        # JWT auth middleware
│   │   ├── models/            # Mongoose User schema
│   │   ├── routes/            # Express route definitions
│   │   ├── services/          # Business logic + price generator
│   │   ├── sockets/           # Socket.IO event handlers
│   │   └── utils/             # Logger
│   └── package.json
│
├── .env.example
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ — [nodejs.org](https://nodejs.org)
- **MongoDB** running locally on port 27017 — [mongodb.com](https://www.mongodb.com/try/download/community)
- **npm** v9+

---

## Quick Start

### 1. Clone / open the project

```bash
cd "e:\Cupa Dashboard"
```

### 2. Set up the server

```bash
cd server
npm install
```

The server `.env` file is pre-configured for local development. To customize, copy the example:

```bash
cp ../.env.example .env
```

Edit `.env` if needed:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/stockbroker
JWT_SECRET=stockpulse_dev_secret_key_minimum_32_characters_long_abc123xyz
CLIENT_ORIGIN=http://localhost:5173
```

### 3. Set up the client

```bash
cd ../client
npm install
```

### 4. Start MongoDB

Make sure MongoDB is running:
```bash
# Windows (if installed as a service)
net start MongoDB

# Or run directly
mongod --dbpath C:\data\db
```

### 5. Start the server

```bash
cd server
npm run dev
```

You should see:
```
[...] INFO  Connecting to MongoDB...
[...] INFO  MongoDB connected: mongodb://localhost:27017/stockbroker
[...] INFO  Server is running on http://localhost:5000
[...] INFO  Starting price generator | interval: 1000ms | stocks: GOOG, TSLA, AMZN, META, NVDA
```

### 6. Start the client

```bash
cd client
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms
  ➜  Local:   http://localhost:5173/
```

### 7. Open the dashboard

Navigate to **http://localhost:5173** in your browser.

---

## Supported Stocks

| Symbol | Company | Base Price |
|---|---|---|
| GOOG | Alphabet Inc. | $175.00 |
| TSLA | Tesla Inc. | $310.00 |
| AMZN | Amazon.com Inc. | $185.00 |
| META | Meta Platforms | $510.00 |
| NVDA | NVIDIA Corp. | $900.00 |

---

## API Reference

### Base URL: `http://localhost:5000/api`

All protected endpoints require:
```
Authorization: Bearer <jwt_token>
```

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/login` | ❌ | Login with email. Returns JWT. |
| GET | `/stocks/subscriptions` | ✅ | Get user's subscribed stocks |
| POST | `/stocks/subscribe` | ✅ | Subscribe to a stock |
| POST | `/stocks/unsubscribe` | ✅ | Unsubscribe from a stock |
| GET | `/health` | ❌ | Server health check |

### POST `/api/auth/login`
```json
// Request
{ "email": "alice@example.com" }

// Response 200
{
  "token": "eyJhbGci...",
  "user": {
    "_id": "...",
    "email": "alice@example.com",
    "subscriptions": ["GOOG", "TSLA"]
  }
}
```

---

## Socket.IO Events

### Client → Server
| Event | Payload | Description |
|---|---|---|
| `subscribe_stock` | `{ symbol: "GOOG" }` | Join the GOOG price room |
| `unsubscribe_stock` | `{ symbol: "GOOG" }` | Leave the GOOG price room |

### Server → Client
| Event | Payload | Description |
|---|---|---|
| `stock_price_update` | `{ symbol, price, change, direction, ... }` | Live price tick (every 1s) |
| `connection_ack` | `{ userId, subscriptions }` | Sent on successful socket auth |
| `subscribe_ack` | `{ symbol, message }` | Confirmation of room join |
| `unsubscribe_ack` | `{ symbol, message }` | Confirmation of room leave |
| `error` | `{ message }` | Validation or auth error |

### Socket Authentication
```javascript
// Client connects with JWT in handshake
const socket = io('http://localhost:5000', {
  auth: { token: '<jwt_token>' }
});
```

---

## MongoDB Schema

```typescript
// Collection: users
{
  _id:           ObjectId,
  email:         String,      // unique, lowercase, validated
  subscriptions: String[],    // enum: ['GOOG','TSLA','AMZN','META','NVDA']
  createdAt:     Date,
  updatedAt:     Date
}
```

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `5000` | Express server port |
| `MONGO_URI` | `mongodb://localhost:27017/stockbroker` | MongoDB connection string |
| `JWT_SECRET` | — | Secret for signing JWTs (required) |
| `CLIENT_ORIGIN` | `http://localhost:5173` | CORS-allowed frontend origin |

---

## Requirement Verification

This section maps every assignment requirement to its implementation.

### ✅ 1. Email-only login
- **Frontend**: `LoginPage.tsx` — email input with RFC 5322 regex validation, no password field
- **Backend**: `POST /api/auth/login` — accepts `{ email }`, validates format, creates user if not found
- **Schema**: `User.ts` — no password field; `email` is the only identity field

### ✅ 2. Exactly 5 supported stocks: GOOG, TSLA, AMZN, META, NVDA
- **Backend**: `constants.ts` — `SUPPORTED_STOCKS = ['GOOG','TSLA','AMZN','META','NVDA']`
- **DB Schema**: `User.ts` — `subscriptions: [{ type: String, enum: SUPPORTED_STOCKS }]`
- **API validation**: Subscribe/unsubscribe controllers reject any symbol not in the enum
- **Frontend**: `types/index.ts` — mirrors `StockSymbol` union type

### ✅ 3. Users can subscribe and unsubscribe
- **API**: `POST /api/stocks/subscribe` and `POST /api/stocks/unsubscribe`
- **DB**: `$addToSet` for subscribe (prevents duplicates), `$pull` for unsubscribe
- **Socket**: `subscribe_stock` → `socket.join(symbol)`, `unsubscribe_stock` → `socket.leave(symbol)`
- **Frontend**: Subscribe button in `StockCard.tsx`; coordinated REST + socket action in `DashboardPage.tsx`

### ✅ 4. Stock prices update every second without page refresh
- **Backend**: `priceGenerator.ts` — `setInterval(1000ms)` generates prices for all 5 stocks every second
- **Transport**: Socket.IO WebSocket — no HTTP polling, no page refresh required
- **Frontend**: `DashboardPage.tsx` listens to `stock_price_update` and calls `setPrices(...)` to update React state in real time

### ✅ 5. Multiple users can remain connected simultaneously
- **Architecture**: Each user connection is an independent Socket.IO socket (`socket.id`)
- **Auth**: JWT verified independently per socket in `socketAuth.ts`
- **No shared state** between users: subscriptions and room memberships are per-socket
- **Same user, multiple tabs**: Each tab creates its own socket connection (safe, rooms are additive)

### ✅ 6. Different users can subscribe to different stocks
- **DB**: Each `User` document has its own `subscriptions[]` array
- **REST**: `GET /api/stocks/subscriptions` uses JWT to identify the caller and returns only their subscriptions
- **UI**: `Portfolio.tsx` renders only the authenticated user's subscribed stocks

### ✅ 7. Updates delivered ONLY to subscribed users via Socket.IO rooms
- **Room join**: Client emits `subscribe_stock` → server calls `socket.join("GOOG")`
- **Room-targeted emit**: Price generator uses `io.to("GOOG").emit(...)` — **not** `io.emit()` (global)
- **Auto-join on connect**: `stockSocket.ts` (server) fetches DB subscriptions and auto-joins rooms
- **Re-join on reconnect**: `DashboardPage.tsx` calls `rejoinAllRooms()` on socket `connect` event

### ✅ 8. User subscriptions persist in MongoDB
- **Subscribe**: `$addToSet` writes to MongoDB immediately
- **Unsubscribe**: `$pull` removes from MongoDB immediately
- **On page load**: `GET /api/stocks/subscriptions` restores subscriptions from DB
- **On socket connect**: Server reads DB and auto-joins the user's rooms — verified by `stockSocket.ts`

---

## Development Commands

```bash
# Server
cd server
npm run dev          # Start with hot-reload (ts-node-dev)
npm run build        # Compile TypeScript to dist/
npm run start        # Run compiled JS

# Client
cd client
npm run dev          # Start Vite dev server
npm run build        # Build for production
npm run typecheck    # Run TypeScript type checker
```

---

## Multi-User Testing

Open two browser tabs and test:

1. Tab 1: Login as `alice@demo.com` → Subscribe to **GOOG** and **TSLA**
2. Tab 2: Login as `bob@demo.com` → Subscribe to **META** and **NVDA**
3. Verify Alice sees GOOG and TSLA prices updating in her Portfolio
4. Verify Bob sees META and NVDA prices updating in his Portfolio
5. Verify neither user sees the other's stocks
6. Alice unsubscribes from TSLA → TSLA disappears instantly; GOOG keeps updating
7. Refresh Alice's page → GOOG subscription is restored from MongoDB
8. Check the sidebar connection badge — should show **Live** ✅

---

## License

MIT
