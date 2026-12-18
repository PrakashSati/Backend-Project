# Arogya Bachat

A full-stack healthcare **membership** platform — a discount card, not insurance. Members buy an
annual family plan, get a digital membership card with a QR code, and save up to 40% at partner
hospitals, labs and pharmacies. Partners verify the card instantly, and admins manage members,
plans, partners, orders and enquiries.

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 18 · Vite · Tailwind CSS · Framer Motion · lucide-react · sonner |
| Backend | Node · Express · Mongoose |
| Database | MongoDB |
| Payments | Razorpay (with a built-in mock gateway for local development) |
| Auth | JWT access token (in memory) + refresh token (httpOnly cookie) + mobile OTP |

## Getting started

```bash
# install everything (root, server, client)
npm run install:all

# run the API and web app together
npm run dev
```

- Web app → http://localhost:5180
- API → http://localhost:8000/api/v1/health

Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` (defaults to a local MongoDB at
`mongodb://127.0.0.1:27017/examplehealth`). On first run the server seeds the plans, a partner
network, and an admin account.

**Demo admin:** `admin@arogyabachat.com` / `Admin@12345`

### Try the member flow
1. Open the web app → **Get your card** → pick a plan.
2. Register (in development the OTP is printed to the server console and shown on screen).
3. Checkout — with no Razorpay keys the mock gateway completes payment locally.
4. Your digital card is issued instantly at `/account/card`; open its verify link to see the
   partner-facing check.

## Project layout

```
arogyabachat/
├── server/          # Express + MongoDB API
│   └── src/
│       ├── config/      business + env config
│       ├── models/      Member, Plan, Order, Membership, Card, Partner, Enquiry, AuditLog
│       ├── controllers/ auth, order, card, member, admin, partner, enquiry, plan
│       ├── services/    payment (razorpay + mock), membership, otp
│       ├── routes/      versioned under /api/v1
│       └── seed/        plans, partners, admin (auto-runs on an empty database)
└── client/          # React + Vite app
    └── src/
        ├── components/  ui, layout, marketing, admin, legal
        ├── pages/       public, auth, account, admin, legal
        ├── lib/         api, auth, theme, i18n, motion, format
        └── data/        services, faqs, content, media
```

## Configuration

| Var | Effect |
|---|---|
| `MONGODB_URI` | MongoDB connection string. |
| `RAZORPAY_KEY_ID` / `_SECRET` | Blank → mock gateway. Add test keys (`rzp_test_…`) for real Razorpay. |
| `RAZORPAY_WEBHOOK_SECRET` | Required to verify live webhooks. |
| `SEED_ADMIN_EMAIL` / `_PASSWORD` | The seeded admin account. |

Business identity (legal entity, GSTIN, contact, disclaimer) lives in
`server/src/config/business.js`.

## Scripts

| Command | What |
|---|---|
| `npm run dev` | Run API + web together |
| `npm run dev:server` / `dev:client` | Run one side |
| `npm run seed` | Re-seed (run with the dev server stopped) |
| `npm run build` | Build the client for production |

## Features

- **Public site** — landing, plans, a searchable partner network, service pages, about, contact,
  FAQ, a savings calculator, careers, and card verification.
- **Members** — register + mobile OTP, login, dashboard, digital card with QR, family management,
  profile, orders, and Razorpay/mock checkout.
- **Admin** — dashboard stats, member management with activate/deactivate, plan CRUD, orders,
  enquiries, and partner CRUD.
- **Experience** — light/dark themes with an animated toggle, English/Hindi language switch, and a
  branded intro loader.

## Production notes

Point `MONGODB_URI` at a managed MongoDB (Atlas), add live Razorpay keys and a webhook secret, and
host the Node API and the built client. Publish the refund, cancellation and grievance policies and
complete payment-gateway onboarding before going live.
