# 👁️ FocusVision

**A real-time AI-powered distraction detection app for deep work sessions.**

Built by [M Adhitya](https://rewrite-labs.netlify.app) — AI Engineer & Founder of Rewrite Labs.

---

## 🧠 What It Does

FocusVision uses your webcam and a TensorFlow.js object detection model (COCO-SSD) to watch your workspace in real time. The moment it spots a distraction — your phone, food, the TV, or an uninvited visitor — it fires an alert, sounds a beep, and logs the interruption. When your session ends, you get a full performance breakdown: focus score, distraction count, longest streak, and a per-category breakdown.

Think of it as a productivity co-pilot that keeps you honest.

---

## ✨ Features

### 🔍 Real-Time Detection
- Runs entirely in the browser using TensorFlow.js — no server, no cloud, no data leaves your machine
- Powered by the COCO-SSD model for fast, accurate object detection

### 🚨 Distraction Categories (all toggleable)
| Category | What It Catches |
|---|---|
| **Phone** | Cell phone / mobile phone in frame |
| **Food** | Banana, apple, sandwich, pizza, donut, and more |
| **TV** | Television or remote control visible |
| **Visitor** | More than one person in the frame |
| **Seat Empty** | You've left your desk (triggers after 5 seconds) |

### ⏱️ Session Tracking
- Live session timer
- Real-time focus score (% of time spent distraction-free)
- Longest uninterrupted focus streak
- Distraction count (live, per session)
- Session history — last 30 sessions stored locally

### 🔔 Multi-Channel Alerts
- Pulsing red border animation when a distraction is detected
- Audio beep (via Web Audio API)
- Browser push notifications (with permission)
- 5-minute snooze per alert category

### 🎯 Session Goals
- Set a focus goal (e.g., 25 minutes — Pomodoro style)
- Plays a success sound and shows a banner + notification when goal is reached
- Session summary on stop: score, duration, breakdown, goal met/missed

### 👻 Ghost Mode
- Hides the video scanner overlay — useful when you want detection running discreetly

### 🖥️ UI
- Terminal-aesthetic dark interface: `#0a0a0a` background, `#00ff41` green accents
- Monospace font throughout
- Fully responsive (desktop + mobile)

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 18 |
| Build Tool | Vite 5 |
| Styling | Tailwind CSS 3 |
| AI / ML | TensorFlow.js 4, COCO-SSD |
| Icons | Lucide React |
| Notifications | Web Notifications API |
| Audio | Web Audio API |
| Storage | localStorage (session history) |

---

## 📁 Project Structure

```
focusvision/
├── src/
│   ├── main.jsx                        # App entry point
│   ├── globals.css                     # Global styles & animations
│   ├── pages/
│   │   └── FocusVision.jsx             # Root page component & core logic
│   └── components/
│       ├── ui/
│       │   ├── button.jsx              # Reusable button component
│       │   └── dialog.jsx              # Reusable dialog / modal component
│       └── vision/
│           ├── VideoScanner.jsx        # Webcam feed + TF.js detection loop
│           ├── ControlPanel.jsx        # Start/stop, ghost mode, goal, toggles
│           ├── StatusIndicator.jsx     # Live status chip in the header
│           ├── AlertOverlay.jsx        # Full-screen alert overlay + snooze
│           ├── SessionStats.jsx        # Live stats bar during a session
│           ├── SessionSummary.jsx      # End-of-session modal with breakdown
│           ├── HistoryPanel.jsx        # Sidebar showing past 30 sessions
│           └── AboutSection.jsx        # About dialog (Rewrite Labs info)
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 18
- A modern browser (Chrome recommended for best webcam + TF.js performance)
- A webcam

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/focusvision.git
cd focusvision

# Install dependencies
npm install

# Start the dev server
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
```

The output will be in the `dist/` folder — deploy it to any static host (Vercel, Netlify, GitHub Pages, etc.).

### Preview Production Build Locally

```bash
npm run preview
```

---

## 🔒 Privacy

FocusVision processes all video **locally in your browser**. No frames, images, or detection results are ever sent to any server. The only data that persists is your session history, which is stored in your browser's `localStorage`.

---

## ⚙️ How Detection Works

1. On session start, FocusVision loads the COCO-SSD model via TensorFlow.js.
2. It runs inference on the live webcam feed at a regular interval.
3. Each prediction includes a class label and confidence score.
4. Enabled distraction types are checked against configurable thresholds (e.g., `score > 0.4` for phone, `score > 0.5` for food).
5. When a distraction is confirmed, an alert fires with an 8-second cooldown to prevent spam.
6. Clearing the distraction from frame automatically resolves the alert.

---

## 🗺️ Roadmap

- [ ] Posture detection (slouch alert)
- [ ] Emotion / drowsiness detection
- [ ] Exportable session reports (PDF / CSV)
- [ ] Custom alert sound upload
- [ ] Configurable cooldown durations
- [ ] Cloud sync for session history

---

## 👨‍💻 Author

**M Adhitya** — AI Engineer, Founder of Rewrite Labs, and author of *The Rewrite*.  
Working at the intersection of Computer Vision, Deep Tech, and Psychology.

🌐 [rewrite-labs.netlify.app](https://rewrite-labs.netlify.app)

---

## 📄 License

This project is private. All rights reserved — © 2026 Rewrite Labs.
