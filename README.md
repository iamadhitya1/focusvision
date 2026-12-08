# FocusVision

**Real-time distraction detection so you actually ship.**

[![Live App](https://img.shields.io/badge/Live%20App-focusvision--rwl.vercel.app-00ff41?style=for-the-badge)](https://focusvision-rwl.vercel.app)
[![Free to Start](https://img.shields.io/badge/Free%20Tier-25%20min%2Fday-00ff41?style=for-the-badge)]()
[![Pro](https://img.shields.io/badge/Pro-₹199%2Fmo-gold?style=for-the-badge)]()
[![Part of Rewrite Labs](https://img.shields.io/badge/Part%20of-Rewrite%20Labs-0a0a0a?style=for-the-badge)](https://rewritelabs.vercel.app)

---

## What Is FocusVision?

FocusVision uses your webcam and TensorFlow.js to watch your workspace in real time. The moment it detects a distraction — your phone, food, the TV, a visitor — it fires an alert, sounds a beep, and logs it.

When your session ends, you get a full breakdown: focus score, distraction count by category, longest focus streak, and session history.

You have the ideas. You just need to stay in the chair long enough to ship them.

🌐 **[focusvision-rwl.vercel.app](https://focusvision-rwl.vercel.app)**

---

## How It Works

1. Sign in with Google or email (via Clerk)
2. Set your session goal (e.g. 25 minutes)
3. Enable or disable which distraction types to watch for
4. Start — FocusVision runs in your browser tab, watching in real time
5. Every distraction is logged. End the session to see your full breakdown.

---

## What It Detects

| Category | What Triggers It |
|---|---|
| 📱 Phone | Mobile phone visible in frame |
| 🍕 Food | Food items detected (banana, pizza, sandwich, and more) |
| 📺 TV | Television or remote control in frame |
| 👥 Visitor | More than one person detected |
| 🪑 Seat Empty | You've left your desk (triggers after 5 seconds) |

All 5 categories are individually toggleable. Detection runs via COCO-SSD (TensorFlow.js) — entirely in your browser.

---

## Free vs Pro

| Feature | Free | Pro |
|---|---|---|
| Daily session limit | 25 min/day | Unlimited |
| Distraction detection | All 5 types | All 5 types |
| Session history | Last 7 sessions | 90-day history |
| Ghost Mode | ❌ | ✅ (stealth monitoring, UI hidden) |
| Session report export | ❌ | ✅ |
| Price | ₹0 | ₹199/month · ₹1,499/year |

Pro is billed via Razorpay. Cancel anytime. 7-day money-back guarantee.

---

## Session Stats

Every session tracks:

- **Focus Score** — % of session spent distraction-free
- **Distraction Count** — total interruptions logged
- **Distraction Breakdown** — by category (phone vs food vs TV etc.)
- **Longest Streak** — longest uninterrupted focus run
- **Session Goal** — met or missed

---

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | React 19 + Vite |
| Styling | Tailwind CSS |
| AI / ML | TensorFlow.js 4 + COCO-SSD model |
| Auth | Clerk (Google + email sign-in) |
| Payments | Razorpay (monthly + yearly subscriptions) |
| Alerts | Web Notifications API + Web Audio API |
| Storage | localStorage (session history, per user ID) |
| Deployment | Vercel (serverless functions) |

### API Routes (Vercel Serverless)

| Route | Purpose |
|---|---|
| `POST /api/create-subscription` | Creates a Razorpay subscription |
| `POST /api/verify-payment` | Verifies HMAC signature post-payment |
| `POST /api/verify-subscription` | Checks active subscription status |

---

## Privacy

- All video processing runs **locally in your browser** via TensorFlow.js — no frames are ever sent to a server
- Session history is stored in your browser's localStorage, keyed to your user ID
- Auth is handled by Clerk — only your name and email are stored
- Webcam access is revoked when the session ends

---

## Part of Rewrite Labs

FocusVision is one of six AI tools built under [Rewrite Labs](https://rewritelabs.vercel.app) — an AI tool studio for engineers and builders.

| Tool | What It Solves |
|---|---|
| [Unclause](https://unclause-rwl.vercel.app) | Understand contracts before you sign |
| [ToneFix](https://tonefix-rwl.vercel.app) | Fix your tone before you hit send |
| [Lectura.AI](https://lectura-rwl.vercel.app) | AI lecture transcription + study tools |
| [DataPulse](https://datapulse-rwl.vercel.app) | Upload data, get instant insights |
| [Rewrite OS](https://rewriteos-rwl.vercel.app) | Personal OS for engineers |

---

## The Builder

**[M. Adhitya](https://iamadhitya.vercel.app)** — builder at [Rewrite Labs](https://rewritelabs.vercel.app) personal studio, final-year B.Tech Computer Engineering student. Builds AI products and open source libraries.

[![Portfolio](https://img.shields.io/badge/Portfolio-iamadhitya.vercel.app-00ffff?style=flat-square)](https://iamadhitya.vercel.app)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-M.%20Adhitya-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/iamadhitya/)
[![Rewrite Labs](https://img.shields.io/badge/Studio-rewritelabs.vercel.app-00ff41?style=flat-square)](https://rewritelabs.vercel.app)

---

© 2026 Rewrite Labs · All rights reserved.

---

## Set up on a new laptop

Install [Git](https://git-scm.com) and [Node.js 22](https://nodejs.org). Then:

```powershell
git clone https://github.com/iamadhitya1/focusvision.git focusvision
```

```powershell
cd focusvision
```

```powershell
npm ci
```

### Keys

Create `.env.local` in the project folder. Never commit it. Add the same values in the Vercel
project under Settings, Environment Variables.

| Name | Where to get it |
|---|---|
| `VITE_CLERK_PUBLISHABLE_KEY` | Clerk dashboard, API keys |
| `VITE_RAZORPAY_KEY_ID` | Razorpay dashboard, API keys (public key id) |
| `RAZORPAY_KEY_ID` | Razorpay dashboard, API keys |
| `RAZORPAY_KEY_SECRET` | Razorpay dashboard, API keys (server only) |
| `PADDLE_API_KEY` | Paddle dashboard (only for the older licence-key check) |
| `FOCUSVISION_PRODUCT_ID` | Paddle dashboard (only for the older licence-key check) |

### Run, test and deploy

```powershell
npm run dev
```

```powershell
npm test
```

`npm run dev` serves the frontend only. The functions in `api/` run on Vercel (or with `npx vercel dev`).

Deploy. Link the project once. The build script then writes a separate deploy folder:

```powershell
npx vercel link --project focusvision
```

```powershell
npm run build:vercel
```

```powershell
cd ../focusvision-deploy
```

```powershell
npx vercel --prod
```

## Licence

All rights reserved. See [LICENSE](LICENSE).
