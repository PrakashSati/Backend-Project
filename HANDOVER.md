# Arogya Bachat — Handover

Healthcare discount-membership platform. Legal entity: **Example Health Solutions Private Limited**.

- **Live site:** https://arogyabachat.com
- **Admin panel:** https://arogyabachat.com/admin (log in with the seeded admin account)
- **Stack:** React + Vite + Tailwind (client) · Node/Express + Mongoose (server) · MongoDB Atlas
- **Hosting:** AWS EC2 (Ubuntu, ap-south-1) · Nginx · PM2 process `arogya-api`
- **Repo:** GitHub `RiteshYadav0021/Arogyabachat`, branch `main`

---

## ✅ Live & working
- Membership plans, checkout & **Razorpay LIVE** payments
- Simplified KYC at checkout (Aadhaar optional, email optional, "how did you hear about us")
- Digital membership card (front/back, multiple designs, PDF download)
- Member dashboard, profile, family members, My Card
- **Email** (signup verification OTP, password-reset OTP, card-activated / suspended) — via **Gmail SMTP**
- **WhatsApp card notifications** (issued / activated / suspended / reactivated) — approved `card_status` template with a "View my card" button, sending from **+91 90000 00002**
- **Admin panel:** members, partners, enquiries (search, delete, bulk-delete), add member & card (walk-in / agent sale), KYC review, card activate/suspend, editable leadership
- Public pages: Home, Network (searchable partners), Plans, About (with certificates), Contact, legal pages
- HTTPS/SSL valid, EN/HI language support

## ⏳ Pending on external providers (no dev work needed — they switch on automatically)
| Item | Status | Notes |
|------|--------|-------|
| **WhatsApp login-OTP** | Deferred (Meta gate) | Meta restricts Authentication templates for new numbers; usually opens after some sending history. Email OTP covers login meanwhile. |
| **AWS SES email** | Denied (using Gmail instead) | SES production access was denied; switched to Gmail SMTP (works now). Can re-appeal SES later for higher volume + branded from-address. |
| **GSTIN certificate** | Client to provide | For invoices/footer when available. |

## ⚠️ Known limits
- **Gmail SMTP: ~500 emails/day.** Fine for current volume. If signups exceed this, move to Google Workspace (2,000/day) or a re-approved AWS SES.
- Front-end main JS bundle ~510 kB (172 kB gzipped) — site still loads fast; optional future optimization (code-splitting).

---

## Operating the site

### Admin access
Log in at `/admin` with the seeded admin account. Credentials are set via `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in the server `.env` (kept off the repo — see below).

### Deploy (code changes)
Push to `main` → GitHub Actions auto-deploys to EC2 (git reset --hard origin/main → install → build → `pm2 restart arogya-api`). No manual step normally needed.

### Server (EC2)
```bash
pm2 status                      # app status
pm2 logs arogya-api --lines 50  # logs
pm2 restart arogya-api --update-env   # restart after an .env change
```
App directory: `~/Arogyabachat` · server env: `~/Arogyabachat/server/.env`

### Configuration / secrets
All secrets live in `server/.env` **on the server** (and a local copy) — **never committed to git** (`.gitignore` excludes `.env`, `*.pem`, `*.key`, `*.csv`). `server/.env.example` lists every required key with placeholder values as a setup template. Secret inventory (values held separately, not in this repo):
- MongoDB Atlas connection (user/pass)
- Razorpay LIVE key/secret + webhook secret
- Gmail App Password (email)
- WhatsApp Cloud API token (permanent system-user) + phone/WABA IDs
- Google/Facebook OAuth client secrets
- EC2 SSH key (`arogya-key.pem` — local only)

### Local setup
```bash
npm run install:all      # install root + server + client
cp server/.env.example server/.env   # then fill in values
npm run seed             # create the admin account
npm run dev              # run client + server locally
```

---

*Handover prepared 2026-08-09.*
