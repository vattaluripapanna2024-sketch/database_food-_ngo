# FoodShare Connect

FoodShare Connect is a full-stack food redistribution platform that matches surplus food from donors to nearby NGO requests and enables volunteers to handle delivery logistics.

## Folder Structure

```text
food-donation-&-ngo-management-system/
├─ src/
│  ├─ App.tsx                # Role-based UI (auth + donor/ngo/volunteer dashboards)
│  ├─ lib/
│  │  └─ api.ts              # API client + local session handling
│  └─ types.ts               # Shared frontend types
├─ server/
│  ├─ app.ts                 # Express API server
│  ├─ data.ts                # In-memory sample data store
│  ├─ matching.ts            # Smart matching algorithm
│  └─ types.ts               # Backend domain models
├─ db/
│  ├─ schema.sql             # Relational schema (PostgreSQL)
│  └─ seed.sql               # Sample test data
├─ package.json
└─ README.md
```

## Tech Stack

- Frontend: React + Vite + TypeScript
- Backend: Node.js + Express + TypeScript
- Database design: PostgreSQL SQL scripts (schema + seed data included)
- Auth: JWT-based role login

## Key Features Implemented

- Authentication with 3 roles: donor, NGO, volunteer
- Location attributes: city, area, address, pincode, optional GPS at registration
- Donor module: create donation listing + view status (`pending`, `assigned`, `delivered`)
- NGO module: create requirement requests + nearby donation matches + area filter
- Volunteer module: view optimized pickup tasks, assign deliveries, update statuses
- Smart matching:
  - same city matching
  - nearest area preference
  - quantity compatibility
  - urgent request priority
  - expiry-time priority
- Duplicate allocation prevention at delivery assignment
- Basic assignment notification response from API
- Expiry warnings and urgency highlights in UI

## API Endpoints

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`

### Donor
- `POST /api/donations`
- `GET /api/donations/my`

### NGO
- `POST /api/ngo-requests`
- `GET /api/ngo-requests/my`
- `GET /api/ngo/matches?area=Adyar`

### Matching
- `GET /api/matches/suggestions?city=Chennai&area=Adyar`

### Volunteer / Delivery
- `GET /api/volunteer/tasks`
- `POST /api/deliveries/assign`
- `PATCH /api/deliveries/:deliveryId/status`
- `GET /api/deliveries/my`

### Utility
- `GET /api/health`

## Run Locally

1. Install dependencies:
   - `npm install`
2. Start backend API:
   - `npm run dev:server`
3. Start frontend app:
   - `npm run dev`
4. Open frontend at:
   - [http://localhost:3000](http://localhost:3000)

## Demo Login Accounts

- Donor: `donor@foodshare.local` / `pass123`
- NGO: `ngo@foodshare.local` / `pass123`
- Volunteer: `volunteer@foodshare.local` / `pass123`

## Database Scripts

- Schema: `db/schema.sql`
- Seed data: `db/seed.sql`

These scripts are designed for PostgreSQL and match the data model requested:
`Users`, `Donations`, `NGO_Requests`, `Volunteers`, `Delivery`.
