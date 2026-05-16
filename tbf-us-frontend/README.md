# TBF-US Frontend

**Travel Buddy Finder for University Students**  
React + Vite + Tailwind CSS frontend connected to the existing Express/MongoDB backend.

---

## Backend Understanding

| Resource   | Endpoints                                      | Auth Required         |
|------------|------------------------------------------------|----------------------|
| Auth       | `POST /auth/register`, `POST /auth/login`      | No                   |
| Trips      | `GET /trips`, `GET /trips/:id`                 | No                   |
|            | `POST /trips`, `PATCH /trips/:id`, `DELETE /trips/:id` | Yes (JWT)   |
| Requests   | `GET /requests`                                | No                   |
|            | `POST /requests`, `PATCH /requests/:id`        | Yes (JWT)            |
| Users      | `GET /users`, `GET /users/:id`, `PATCH`, `DELETE` | No                |

**JWT**: Backend sends raw token `{ token }` on login.  
Token is sent as `Authorization: <token>` header (no "Bearer" prefix — matches backend authMiddleware).  
Token secret: `"secretkey"`, expires in `1h`.

---

## Frontend Folder Structure

```
src/
├── api/
│   ├── axiosInstance.js   ← Axios with JWT interceptor
│   ├── authApi.js         ← /auth/register, /auth/login
│   ├── tripsApi.js        ← /trips CRUD
│   ├── requestsApi.js     ← /requests CRUD
│   └── usersApi.js        ← /users CRUD
├── components/
│   ├── Navbar.jsx
│   ├── TripCard.jsx
│   ├── FormInput.jsx
│   ├── Alert.jsx
│   └── LoadingSpinner.jsx
├── context/
│   └── AuthContext.jsx    ← JWT storage, login/logout
├── layouts/
│   └── MainLayout.jsx
├── pages/
│   ├── Home.jsx
│   ├── AuthPage.jsx       ← Login + Register tabs
│   ├── TripsPage.jsx      ← Browse trips, filter, request to join
│   ├── PostTripPage.jsx   ← Post a new trip (protected)
│   ├── Dashboard.jsx      ← Manage trips & requests (protected)
│   └── NotFound.jsx
├── routes/
│   └── ProtectedRoute.jsx
├── utils/
│   ├── jwtDecode.js       ← No-library JWT payload decoder
│   └── localization.js    ← LKR formatter, SL phone validator, cities
└── styles/
    └── index.css          ← Tailwind + glassmorphism utilities
```

---

## Setup Instructions

### 1. Backend first

```bash
cd "pro 1 - Copy/frontend"
npm install
# Add mongoose to package.json if missing:
npm install mongoose
nodemon index.js
# Runs on http://localhost:3000
```

**Important:** Add CORS to backend `index.js`:

```js
import cors from 'cors'
app.use(cors({ origin: 'http://localhost:5173' }))
```

Then: `npm install cors`

### 2. Frontend

```bash
cd tbf-us-frontend
npm install
npm run dev
# Runs on http://localhost:5173
```

The `vite.config.js` proxies all API calls to `http://localhost:3000` automatically.

---

## Environment Variables

Create `.env` in the frontend root (already provided):

```
VITE_API_BASE_URL=http://localhost:3000
```

---

## Minimal Backend Changes Required

1. **Add CORS middleware** — required for browser requests to work:
   ```js
   import cors from 'cors'
   app.use(cors({ origin: 'http://localhost:5173' }))
   ```
2. **Add mongoose** to dependencies (may be missing from package.json):
   ```bash
   npm install mongoose
   ```

No other backend changes needed. All frontend adapts to the existing API contract.

---

## Assumptions Made

- `Authorization` header sent as raw token (no "Bearer " prefix) — matching `req.header("Authorization")` in authMiddleware
- Trip model has no `postedBy` field — Dashboard shows all trips/requests globally
- `Request.requesterId` stores the MongoDB user `_id` string from JWT payload
- `travelDate` stored as String on backend — frontend sends `YYYY-MM-DD`
- LKR currency used throughout (Sri Lankan Rupees)
- Student phone validation: Sri Lankan format `07XXXXXXXX`

---

## Sri Lankan Localization

- Currency: LKR (Sri Lankan Rupees) via `Intl.NumberFormat`
- Date format: DD/MM/YYYY (en-LK locale)
- Phone validation: `07X XXXXXXX` format
- City autocomplete: 20 major Sri Lankan cities
- Vehicle types: Car, Van, Lorry, Bus, Tuk Tuk, Motorbike
