# Getting started — Arogya Bachat

A beginner-friendly guide to running this MERN healthcare-membership platform on your
own machine. It works out of the box with **no external accounts** — no MongoDB
install, no payment keys, no email setup required to see the whole app.

---

## ⚠️ Read this first — where you put the project matters

**Do NOT keep this project inside OneDrive, Desktop, or Documents.**

On Windows those folders are usually synced by OneDrive, which constantly uploads and
"frees up space" on files. `node_modules` has tens of thousands of tiny files, so
OneDrive randomly **deletes / corrupts `node_modules`** — this is the classic
"I installed the frontend and the backend's `node_modules` disappeared" problem.

✅ **Fix:** extract this project to a plain, non-synced folder, e.g.:

```
C:\dev\arogyasamriddhi
```

The three `node_modules` folders (root, `client/`, `server/`) are completely
independent — installing one never touches another. If you ever see modules vanish,
it's the folder location (OneDrive), not the project.

---

## 1. Prerequisites

- **Node.js 20 LTS** (or 18+) and npm — check with `node -v` and `npm -v`
- That's it. MongoDB is optional (see below).

## 2. Install dependencies

From the project **root**, run once:

```bash
npm run install:all
```

This installs the root, `server/`, and `client/` dependencies in turn.

Need to (re)install just one side later? Use the dedicated scripts — they only touch
that folder:

```bash
npm run install:client      # only client/node_modules
npm run install:server      # only server/node_modules
```

To add a new package to one side, `cd` into it first:

```bash
cd client && npm install axios          # adds to the FRONTEND
cd server && npm install dayjs          # adds to the BACKEND
```

## 3. Configure the backend (.env)

Copy the example file and you're done — the defaults run a **fully working local
setup** (in-memory database, mock payments, emails printed to the console):

```bash
cd server
copy .env.example .env        # Windows
# cp .env.example .env        # macOS/Linux
```

What the blank/default values do:
- **`MONGODB_URI` blank** → an in-process MongoDB starts automatically. No install needed.
- **`RAZORPAY_*` blank** → a mock payment gateway runs the full checkout with no real money.
- **`SMTP_*` / `WHATSAPP_*` blank** → OTPs, welcome mails and card messages are printed
  to the server console instead of being sent. (Copy the OTP from the terminal to log in.)

Fill real values only when you want real email / WhatsApp / payments — every field is
commented in `server/.env.example`.

## 4. Seed the admin account

```bash
npm run seed
```

This creates the admin login from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in your
`.env` (default `admin@arogyabachat.com`). Change the password before doing anything real.

## 5. Run it

From the project **root**:

```bash
npm run dev
```

- Frontend (Vite): **http://localhost:5173**
- Backend (Express API): **http://localhost:8000**
- Admin panel: **http://localhost:5173/admin** (log in with the seeded admin)

Stop with `Ctrl+C`.

## 6. Build for production

```bash
npm run build     # builds client/dist, which the server serves in production
```

---

## Project layout

```
arogyasamriddhi/
├─ client/        React + Vite frontend (Tailwind, framer-motion)
│  ├─ src/        pages, components, lib
│  └─ public/     self-hosted images, logo, favicon
├─ server/        Express + Mongoose API
│  ├─ src/        routes, controllers, models, services, seed
│  └─ .env.example
├─ docs/          extra documentation
├─ .github/       CI/CD — GitHub Actions auto-deploys main to the server
├─ package.json   root scripts (dev / build / install:all)
├─ README.md      overview
└─ HANDOVER.md    deeper production/handover notes
```

## How production works (the short version)

1. Code is pushed to the `main` branch on GitHub.
2. A **GitHub Actions** workflow (`.github/workflows/`) SSHes into the server, pulls the
   latest code, runs `npm run install:all` + `npm run build`, and restarts the API with
   **PM2**.
3. The Express server serves both the API and the built React app (`client/dist`).
4. Real secrets (DB, payment, email, WhatsApp keys) live only in the server's `.env`
   and in GitHub Actions **Secrets** — never in the repo. That's why this zip has a
   safe `.env.example` but no real `.env`.

---

## Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| `node_modules` keeps disappearing | Project is inside OneDrive/Desktop. Move it to `C:\dev\...`. |
| Port 5173 or 8000 already in use | Close the other process, or change `PORT` in `.env`. |
| Didn't get an OTP email | Emails are logged to the **server console** until you set `SMTP_*`. Copy it from there. |
| "Cannot connect to database" | Leave `MONGODB_URI` blank to use the built-in in-memory DB. |
| Payment page does nothing | With `RAZORPAY_*` blank the **mock** gateway confirms instantly — that's expected. |

Happy learning! Read `README.md` and `HANDOVER.md` for more depth.
