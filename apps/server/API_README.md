# Newly Added API Endpoints

Base URL: `/api/v1`

All authenticated endpoints require `Authorization: Bearer <token>`.

---

## Booking (`/booking`)

### Customer

| Method | Path | Description |
|--------|------|-------------|
| GET | `/booking/stats` | Booking KPIs: `totalTrips`, `activeBookings`, `averageRating`, `timeSaved` |
| GET | `/booking/dashboard` | Dashboard booking list with filtering and pagination |
| GET | `/booking/dashboard/:id` | Full booking detail; accepts Mongo `_id` or human `bookingId` |
| PATCH | `/booking/:id/rate` | Rate the concierge for a completed booking |
| POST | `/booking/:id/cancellation/request` | Request cancellation of a booking |

### Concierge

| Method | Path | Description |
|--------|------|-------------|
| GET | `/booking/concierge-stats` | KPIs: `totalEarnings`, `todayEarnings`, `monthEarnings`, `completedJobs`, `rating`, `ratingCount` |
| GET | `/booking/concierge/assignments` | Paginated list of the concierge's own assignments with status filtering and search |

### Admin

| Method | Path | Description |
|--------|------|-------------|
| GET | `/booking/admin/payment-transactions` | Paginated payment transaction list |
| GET | `/booking/admin/revenue-stats` | Aggregated revenue stats from all paid bookings |
| GET | `/booking/:id/admin-details` | Full booking document with populated user and concierge |

### Shared

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| GET | `/booking/:id/flight-status` | CUSTOMER, CONCIERGE, ADMIN | Live flight status from FlightAware |
| POST | `/booking/flight-webhook` | — (no auth) | Flight status push webhook; updates `booking.flight.status` and notifies customer |

---

### `GET /booking/dashboard` — Query Params

| Param | Values | Description |
|-------|--------|-------------|
| `tab` | `upcoming\|past\|cancelled` | Filter by booking lifecycle |
| `status` | booking status string | Filter by exact status |
| `search` | string | Search by booking ID fragment |
| `startDate` | ISO date | Range filter start |
| `endDate` | ISO date | Range filter end |
| `page` | number | Page number |
| `limit` | number | Items per page |

### `PATCH /booking/:id/rate` — Request Body

```json
{
  "rating": 4
}
```

`rating` is an integer `1–5`.

### `POST /booking/flight-webhook` — Webhook Payload (provider → server)

```json
{
  "listener_id": 123,
  "changed": ["dep_gate", "dep_delayed"],
  "flight": {
    "flight_iata": "AA100",
    "status": "en-route"
  }
}
```

No auth required unless your flight data provider is configured to sign webhook payloads.

### `GET /booking/:id/flight-status` — Response

```json
{
  "status": "en-route",
  "flightNo": "AA100",
  "airline": "AA",
  "departure": { "iata": "JFK", "scheduled": "2026-03-15T10:00:00", "estimated": "2026-03-15T10:15:00", "delay": 15, "gate": "B12", "terminal": "4" },
  "arrival":   { "iata": "LAX", "scheduled": "2026-03-15T13:00:00", "estimated": "2026-03-15T13:10:00", "delay": 10, "gate": "A5",  "terminal": "2" }
}
```

**Env vars:**
```
FLIGHTAWARE_API_KEY=   # FlightAware AeroAPI key
FLIGHT_WEBHOOK_URL=    # Public URL of POST /api/v1/booking/flight-webhook
```

---

### `GET /booking/concierge/assignments`

Scoped to `concierge: req.user._id` — no cross-concierge leakage.

**Query params:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `status` | `upcoming\|completed\|cancelled` | — | `upcoming` → PENDING + ACTIVE + ADMIN_REVIEW · `completed` → COMPLETED · `cancelled` → CANCELLED. Omit to get all non-ORDER bookings. |
| `search` | string | — | Case-insensitive match on `bookingId`, `passenger.firstName`, `passenger.lastName` |
| `page` | number | `1` | Page number |
| `limit` | number | `20` | Items per page |

**Response:**

```json
{
  "data": {
    "data": [
      {
        "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
        "bookingId": "WG-ABC123",
        "status": "PENDING",
        "subStatus": "AWAITING_ASSIGNMENT",
        "serviceType": "Arrival",
        "priority": "High Priority",
        "price": { "basePrice": 250, "currency": "USD" },
        "financials": { "conciergeEarnings": 187.50 },
        "flight": {
          "airport": { "code": "DEN", "name": "Denver International", "city": "Denver" },
          "flightNo": "UA 345",
          "airline": "United Airlines",
          "dateTime": "2026-03-20T14:30:00Z",
          "gate": "B12",
          "terminal": "West"
        },
        "passenger": {
          "firstName": "Jane",
          "lastName": "Doe",
          "note": "Needs wheelchair assistance",
          "specialServices": ["Wheelchair Assistance"]
        },
        "extras": { "adults": 1, "children": 0, "infants": 0, "bags": 2, "pets": 0, "carSeats": 0 },
        "selectedAddOns": [{ "key": "WHEELCHAIR", "label": "Wheelchair Assistance", "total": 25 }],
        "pricingSnapshot": { "input": { "packageTier": "GOLD" } },
        "isFlagged": false,
        "createdAt": "2026-03-01T10:00:00Z"
      }
    ],
    "pagination": { "total": 42, "page": 1, "limit": 20, "pages": 3 }
  }
}
```

---

### `GET /booking/admin/payment-transactions`

**Query params:**

| Param | Type | Description |
|-------|------|-------------|
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 20) |
| `status` | string | Filter by `payment.status` (e.g. `PAID`, `PENDING`) |
| `search` | string | Search by `bookingId` or passenger name |

**Response:**
```json
{
  "data": [
    {
      "bookingId": "BK-001",
      "user": { "firstName": "Jane", "lastName": "Doe", "email": "jane@example.com" },
      "payment": { "status": "PAID", "amountPaid": { "amount": 350 } },
      "serviceType": "ARRIVAL",
      "flight": { "flightNo": "AA100" },
      "createdAt": "2026-03-01T10:00:00Z"
    }
  ],
  "pagination": { "total": 100, "page": 1, "limit": 20, "pages": 5 }
}
```

Excludes `ORDER` status bookings.

---

### `GET /booking/admin/revenue-stats`

Aggregates revenue from all `PAID` bookings.

**Response:**
```json
{
  "totalRevenue": 12500.00,
  "addOnRevenue": 1200.00,
  "platformFee": 1875.00,
  "totalTransactions": 48,
  "completedBookings": 42
}
```

Returns zeros when no paid bookings exist.

---

### `GET /booking/:id/admin-details`

Returns the full booking document populated with user and concierge details.

**Populates:**
- `user` → `firstName lastName email img_url`
- `concierge` → `firstName lastName email img_url phoneNo stats`

**Response:** Full booking document including `flight`, `passenger`, `extras`, `coordination`, `cancellation`, `assignment`, `payment`, `financials`, `reviews`, `selectedAddOns`, `pricingSnapshot`.

---

### Assignment Completion Fix

`POST /booking/:id/assignment/complete` (CONCIERGE) now persists `assignment.completedAt` so that `GET /booking/dashboard/:id` returns an accurate `assignment.duration` for completed bookings.

---

## Concierge Assignment Actions (`/booking`)

### Assignment Lifecycle

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| POST | `/booking/:id/assignment/accept` | CONCIERGE | Accept an assignment. Sets `status=PENDING`, `subStatus=CONFIRMED`. |
| POST | `/booking/:id/assignment/reject` | CONCIERGE | Reject an assignment. Resets to `AWAITING_ASSIGNMENT`, `dispatchStatus=UNASSIGNED`. |
| POST | `/booking/:id/assignment/start` | CONCIERGE | Start an accepted assignment. Sets `status=ACTIVE`, `subStatus=ACTIVE`. |
| POST | `/booking/:id/assignment/cancel` | CONCIERGE | Cancel an in-progress assignment. Resets booking to `AWAITING_ASSIGNMENT`. |
| POST | `/booking/:id/assignment/complete` | CONCIERGE | Complete the assignment. Calculates financials, credits wallet, updates analytics. |
| PATCH | `/booking/:id/assignment/status` | CONCIERGE | Update real-time assignment status with transition validation. |

### Assignment Status Updates

`PATCH /booking/:id/assignment/status`

The primary endpoint for concierges to self-report their progress. Enforces valid transitions — you cannot skip steps or go backwards.

**Request Body:**

```json
{
  "status": "EN_ROUTE"
}
```

**Transition rules:**

```
ACCEPTED    ← from ASSIGNED, ACCEPTED, PENDING
EN_ROUTE    ← from ACCEPTED
ON_SITE     ← from EN_ROUTE
IN_PROGRESS ← from ON_SITE
WITH_CLIENT ← from IN_PROGRESS
COMPLETED   ← from WITH_CLIENT, IN_PROGRESS, ON_SITE
```

**Full concierge flow using all endpoints:**

```
1. POST /:id/assignment/accept     → dispatchStatus = ASSIGNED (via existing logic)
2. POST /:id/assignment/start      → status = ACTIVE
3. PATCH /:id/assignment/status    → { status: "EN_ROUTE" }
4. PATCH /:id/assignment/status    → { status: "ON_SITE" }
5. PATCH /:id/assignment/status    → { status: "IN_PROGRESS" }
6. PATCH /:id/assignment/status    → { status: "WITH_CLIENT" }
7. POST /:id/assignment/complete   → status = COMPLETED (handles financials)
```

**Response:** `200 — { dispatchStatus: "EN_ROUTE" }`

**Errors:**
- `400` — Invalid status value or invalid transition (e.g. trying to go from ACCEPTED to WITH_CLIENT)
- `404` — Booking not found or not assigned to you

### Dispatch Status Self-Reporting

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| PATCH | `/booking/:id/dispatch-status` | CONCIERGE, SUPER_ADMIN | Update the real-time dispatch status of a booking |

Concierges can only update bookings assigned to them. Admins can update any booking.

**Request Body:**

```json
{
  "dispatchStatus": "EN_ROUTE"
}
```

**Allowed values (concierge):**

| Status | Description |
|--------|-------------|
| `PENDING` | Awaiting action |
| `ACCEPTED` | Concierge accepted the assignment |
| `IN_PROGRESS` | Service is actively in progress |
| `EN_ROUTE` | Concierge en route to meeting point |
| `ON_SITE` | Concierge arrived at meeting point |
| `WITH_CLIENT` | Concierge is with the client |
| `COMPLETED` | Service finished |

**Additional values (admin only):**

| Status | Description |
|--------|-------------|
| `UNASSIGNED` | No concierge assigned |
| `ASSIGNED` | Concierge assigned, not yet accepted |
| `ON_THE_WAY` | Concierge heading to the airport |
| `ON_LOCATION` | Alias for ON_SITE |
| `DONE` | Alias for COMPLETED |
| `NO_SHOW` | Client did not show up |

**Expected concierge self-reporting flow:**

```
PENDING → ACCEPTED → EN_ROUTE → ON_SITE → IN_PROGRESS → WITH_CLIENT → COMPLETED
```

The intermediate statuses (`EN_ROUTE`, `ON_SITE`, `WITH_CLIENT`) are updated via this endpoint. The bookend transitions (`accept`, `start`, `complete`) use the assignment lifecycle endpoints above.

**Response:** `200 — "Dispatch status updated"`

**Errors:**
- `400` — Invalid dispatch status value
- `404` — Booking not found (admin) or not assigned to you (concierge)

---

## Chat (`/chat`)

### Shared

| Method | Path | Roles | Description |
|--------|------|-------|-------------|
| POST | `/chat/init` | Any | Open or return a DM conversation with a specific user |
| POST | `/chat/message` | Any | Send a message to an existing conversation |
| POST | `/chat/message/read` | Any | Mark a conversation as read |

### Customer / Concierge

| Method | Path | Description |
|--------|------|-------------|
| POST | `/chat/support` | Open or return a conversation with the first available `SUPPORT_ADMIN`. No body required. Returns `503` if none exists. |

### `POST /chat/init` — Request Body

```json
{
  "targetUserId": "64f1a2b3c4d5e6f7a8b9c0d1"
}
```

### `POST /chat/message` — Request Body

```json
{
  "conversationId": "64f1a2b3c4d5e6f7a8b9c0d1",
  "targetUserId": "64f1a2b3c4d5e6f7a8b9c0d2",
  "content": "Hello, I have a question about my booking."
}
```

### `POST /chat/message/read` — Request Body

```json
{
  "conversationId": "64f1a2b3c4d5e6f7a8b9c0d1"
}
```

---

## Pricing (`/pricing`)

### Admin

| Method | Path | Description |
|--------|------|-------------|
| PATCH | `/pricing/calculator/policy/:section` | Partial update of a named pricing policy section |

### `PATCH /pricing/calculator/policy/airport-tiers` — Request Body

```json
{
  "airportTierMappings": { "JFK": "TIER_1", "LAX": "TIER_2" },
  "airportTierMultipliers": { "TIER_1": 1.2, "TIER_2": 1.0 },
  "defaultAirportTier": "TIER_2",
  "airportOverrides": {}
}
```

### `PATCH /pricing/calculator/policy/base-packages` — Request Body

```json
{
  "packageBaseRates": { "SILVER": 150, "GOLD": 250, "PLATINUM": 400 },
  "travelerRules": []
}
```

### `PATCH /pricing/calculator/policy/add-ons` — Request Body

```json
{
  "addOns": [
    { "key": "WHEELCHAIR", "label": "Wheelchair Assistance", "pricingType": "FLAT", "unitPrice": 25, "enabled": true }
  ]
}
```

### `PATCH /pricing/calculator/policy/dynamic-rules` — Request Body

```json
{
  "groupDiscountRules": [],
  "timeAdjustments": [],
  "serviceMargin": 0.15,
  "taxRatePct": 0
}
```

### `PATCH /pricing/calculator/policy/cancellation` — Request Body

```json
{
  "cancellationPolicy": [
    { "hoursBeforeService": 24, "refundPct": 100 },
    { "hoursBeforeService": 6,  "refundPct": 50 },
    { "hoursBeforeService": 0,  "refundPct": 0 }
  ]
}
```

### `PATCH /pricing/calculator/policy/payouts` — Request Body

```json
{
  "packageBasePayouts": { "SILVER": 0.7, "GOLD": 0.72, "PLATINUM": 0.75 },
  "tierAdjustmentPct": { "TIER_1": 0.05, "TIER_2": 0 },
  "performanceBonuses": { "fiveStarReview": 10 },
  "urgentBookingBonus": 15
}
```

---

## Profile (`/profile`)

### Admin

| Method | Path | Description |
|--------|------|-------------|
| GET | `/profile/concierges/:id` | Concierge profile + analytics summary |
| GET | `/profile/concierges/:id/jobs` | Concierge jobs, filterable by booking status |
| GET | `/profile/concierges/:id/reviews` | Concierge reviews sourced from bookings |
| GET | `/profile/concierges/:id/payments` | Concierge payment and earnings history |

---

## Blog (`/blog`)

### Public

| Method | Path | Description |
|--------|------|-------------|
| GET | `/blog/posts` | Paginated published posts; supports `search`, `tag`, `page`, `limit` |
| GET | `/blog/posts/recent` | Recent posts for the website; supports `limit` |
| GET | `/blog/posts/:slug` | Single post by slug |

Response shapes: `GET /blog/posts` → `{ items, pagination }` · `GET /blog/posts/recent` → array · `GET /blog/posts/:slug` → full post with `id`, `slug`, `title`, `author`, `date`, `excerpt`, `image`, `tags`, `featured`, `publishedAt`.

---

## Auth (`/auth`) — Response Changes

- `GET /auth/session/user`: `profile.status` no longer returned for `CUSTOMER` role
- `address` fields (`city`, `country`, `zipCode`, `phoneNo`, `address`) now always present even when unset

---

## Booking — Validation Changes

- `POST /booking` / `POST /booking/app`: `passenger.pnr` is now **optional**
