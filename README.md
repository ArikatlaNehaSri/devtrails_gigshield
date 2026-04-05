# 🛡️ GigShield — Production-Ready Parametric Income Insurance Platform

A full production app with **real APIs**, **real database**, **real UPI payouts**, and **real SMS notifications**.

---

## 📁 Project Structure

```
gigshield/
├── backend/              ← Node.js + Express + MongoDB API (port 5000)
├── frontend-worker/      ← React app for delivery partners (port 3000)
└── frontend-admin/       ← React admin panel (port 3001)
```

---

## 🚀 Quick Start (3 terminals)

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- API keys (see .env setup below)

---

### Terminal 1 — Backend

```bash
cd gigshield/backend
cp .env.example .env
# Edit .env with your real API keys (see section below)
npm install
npm run seed        # Creates the admin account
npm run dev         # Starts API on port 5000
```

### Terminal 2 — Worker App

```bash
cd gigshield/frontend-worker
npm install
npm start           # Opens http://localhost:3000
```

### Terminal 3 — Admin App

```bash
cd gigshield/frontend-admin
npm install
npm start           # Opens http://localhost:3001
```

---

## 🔑 Environment Variables Setup

Copy `backend/.env.example` to `backend/.env` and fill in:

### 1. MongoDB
```
MONGODB_URI=mongodb://localhost:27017/gigshield
# OR for Atlas:
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/gigshield
```

### 2. OpenWeatherMap (Weather data — FREE tier)
- Sign up: https://openweathermap.org/api
- Get API key from dashboard
```
OPENWEATHER_API_KEY=your_key_here
```

### 3. WAQI (Air Quality Index — FREE)
- Sign up: https://aqicn.org/api/
- Get token instantly
```
WAQI_API_KEY=your_token_here
```

### 4. Razorpay (UPI Payouts — RazorpayX)
- Sign up: https://razorpay.com/x/
- Create a Current Account → get API keys
- Fund your RazorpayX account for payouts
```
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=your_secret
RAZORPAY_ACCOUNT_NUMBER=your_account_number
```

### 5. Twilio (SMS Notifications — free trial)
- Sign up: https://www.twilio.com/
- Get a trial phone number
```
TWILIO_ACCOUNT_SID=ACxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

### 6. Admin Credentials
```
ADMIN_EMAIL=admin@gigshield.in
ADMIN_PASSWORD=Admin@123456
```

---

## 👤 Worker Flow (localhost:3000)

1. **Register** → 5-step form: name, phone, Aadhaar, platform, city, zone
2. **AI Risk Assessment** → Score calculated from your profile
3. **Choose Plan** → Basic ₹49/wk | Plus ₹89/wk | Pro ₹149/wk
4. **Set UPI** → Your payout destination
5. **Dashboard** → See live weather, policy status, claims
6. **My Policy** → View coverage, update UPI, premium history
7. **My Claims** → See all claims with status, UTR, payout details

### How Claims Work (No Filing Needed!)
```
Every 5 mins → Backend polls OpenWeatherMap + WAQI
              → If AQI > 300 in Delhi → triggers claim for all Delhi workers
              → Fraud check runs (GPS, velocity, duplicates)
              → If safe → Razorpay UPI payout fires automatically
              → Twilio SMS sent to worker: "₹2,100 credited to your UPI"
```

---

## 🔐 Admin Flow (localhost:3001)

**Login:** Use credentials from your `.env` file
- Default: `admin@gigshield.in` / `Admin@123456`

### Admin Pages:

**Dashboard**
- Live KPIs: workers, premiums, payouts, loss ratio
- Weekly bar chart (premiums vs payouts)
- Recent disruption events
- Manual disruption trigger → fires real payouts

**Workers**
- Full worker registry with search & filters
- Click any worker → see risk score, plan, policy ID, UPI
- Suspend worker button

**Claims**
- All claims with fraud scores
- Filter by status (pending, fraud review, paid, rejected)
- Click claim → see all details + fraud flags
- **Approve button** → triggers real Razorpay UPI payout instantly
- **Reject button** → with reason

**Analytics**
- Bar chart: weekly premium vs payout
- Pie chart: workers by city
- Line chart: claims trend
- Full financial summary table

---

## 🌐 Real API Integrations

| Service | Purpose | Endpoint |
|---------|---------|---------|
| OpenWeatherMap | Rain, temp, wind, hail detection | `api.openweathermap.org/data/2.5/weather` |
| WAQI | AQI monitoring (PM2.5, PM10) | `api.waqi.info/feed/{city}` |
| Razorpay X | UPI payouts to workers | `api.razorpay.com/v1/payouts` |
| Twilio | SMS: OTP, claim alerts, payout confirmations | `api.twilio.com/2010-04-01/Messages` |
| MongoDB | All data persistence | Mongoose ODM |

---

## ⚡ Parametric Triggers

| Disruption | Threshold | Plans |
|-----------|----------|-------|
| Heavy Rain | Rainfall > 35 mm/hr | Basic, Plus, Pro |
| Flood Alert | IMD Orange/Red alert | Basic, Plus, Pro |
| Extreme Heat | Temp > 43°C | Basic, Plus, Pro |
| Severe AQI | AQI > 300 | Basic, Plus, Pro |
| Strike/Bandh | Govt declared | Plus, Pro |
| Curfew | Section 144 | Plus, Pro |
| Zone Closure | Platform disabled ≥ 3hr | Plus, Pro |
| Cyclone | IMD cyclone alert | Pro only |
| Hailstorm | Hail > 2cm | Pro only |

---

## 🚫 Excluded (Per Regulations)
- ❌ Health / illness / hospitalization
- ❌ Life insurance / accidental death
- ❌ Vehicle repair / fuel costs
- ❌ Accident payouts
- ✅ Only: income lost due to verified external disruptions

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js, Express, MongoDB, Mongoose |
| Auth | JWT (separate tokens for worker/admin) |
| Weather | OpenWeatherMap REST API |
| AQI | WAQI REST API |
| Payouts | Razorpay X UPI Payouts API |
| SMS | Twilio Programmable SMS |
| Cron | node-cron (polls every 5 mins) |
| Worker Frontend | React 18, React Router v6 |
| Admin Frontend | React 18, Recharts |
| Styling | CSS-in-JS inline styles |
| Fonts | Syne + Inter (Google Fonts) |

---

## 🔒 Security

- Passwords hashed with bcrypt (12 rounds)
- JWT tokens expire in 7 days (worker) / 1 day (admin)
- Separate JWT secrets conceptually via role claim
- Rate limiting: 200 req / 15 min
- Helmet.js security headers
- CORS whitelisted to frontend URLs only
- Input validation on all routes

---

## 📞 Support

For API key setup help or deployment questions, refer to:
- OpenWeatherMap: https://openweathermap.org/api
- WAQI: https://aqicn.org/api/
- Razorpay X: https://razorpay.com/docs/razorpay-x/payouts/
- Twilio: https://www.twilio.com/docs/sms
- MongoDB Atlas: https://www.mongodb.com/atlas
