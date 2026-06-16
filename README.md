<div align="center">

# ⚕️ ArogyaAI — ஆரோக்யாAI — आरोग्यAI

### 🌿 Intelligent AI Health Triage for Rural India

[![React](https://img.shields.io/badge/React-18.2-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-22.x-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-8.x-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://mongodb.com/)
[![Groq](https://img.shields.io/badge/Groq-Llama_3.3_70B-FF6B35?style=for-the-badge&logo=meta&logoColor=white)](https://groq.com/)
[![Vite](https://img.shields.io/badge/Vite-5.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

<br/>

> 🏥 **Free AI-powered symptom checker** built for the 600 million people in rural India who lack easy access to healthcare.  
> Supports **Tamil 🇮🇳 · Hindi 🇮🇳 · English 🇬🇧** with voice input, offline mode, and real government hospital finder.

<br/>

![ArogyaAI Demo](https://via.placeholder.com/900x450/07071a/6366f1?text=ArogyaAI+%E2%80%94+AI+Health+Triage+for+Rural+India)

</div>

---

## 📋 Table of Contents

- [✨ Features](#-features)
- [🖥️ Demo & Screenshots](#️-demo--screenshots)
- [🏗️ Architecture](#️-architecture)
- [🛠️ Tech Stack](#️-tech-stack)
- [🚀 Quick Start](#-quick-start)
- [📁 Project Structure](#-project-structure)
- [🔌 API Reference](#-api-reference)
- [🌐 Multilingual Support](#-multilingual-support)
- [♿ Accessibility](#-accessibility)
- [📱 PWA — Install on Phone](#-pwa--install-on-phone)
- [🏥 Government Hospital Database](#-government-hospital-database)
- [🛡️ Ayushman Bharat Integration](#️-ayushman-bharat-integration)
- [📊 Admin Dashboard](#-admin-dashboard)
- [🔒 Security & Privacy](#-security--privacy)
- [🌍 Impact](#-impact)
- [🤝 Contributing](#-contributing)
- [📄 License](#-license)
- [⚠️ Medical Disclaimer](#️-medical-disclaimer)

---

## ✨ Features

### 🤖 Core AI Features
| Feature | Description |
|---------|-------------|
| 🩺 **AI Symptom Triage** | Powered by Llama 3.3 70B via Groq — analyzes symptoms and classifies severity as Mild / Moderate / Urgent |
| 💬 **Multi-turn Follow-up Chat** | AI asks clarifying questions like a real doctor — "How long? Pain scale? Any fever?" |
| 👨‍⚕️ **3 Doctor Second Opinions** | Get independent opinions from 3 AI specialist doctors with medical consensus |
| 📈 **Severity Trend Tracking** | Tracks if symptoms are worsening, improving, or stable across consultations |
| 📸 **Photo Symptom Upload** | Upload photos of rashes, wounds, or swelling for visual AI analysis |
| 🎙️ **Voice Input** | Speak symptoms in Tamil, Hindi, or English using Web Speech API |

### 🗺️ India-Specific Features
| Feature | Description |
|---------|-------------|
| 🏥 **Government Hospital Finder** | Find nearest PHC, CHC, or District Hospital by 6-digit pincode |
| 🛡️ **Ayushman Bharat Check** | Check PM-JAY eligibility — ₹5 lakh/year free healthcare coverage |
| 🌐 **3 Language Support** | Full UI in English, Tamil (தமிழ்), and Hindi (हिन्दी) |
| 📞 **Emergency Integration** | One-tap call to 108 (Ambulance), 112 (Emergency), 104 (Health Helpline) |
| 📍 **Pincode-based Triage** | India Post API resolves pincode to district and state for accurate referrals |

### 📱 Technical Features
| Feature | Description |
|---------|-------------|
| ⚡ **PWA** | Install on Android/iOS like a native app — works offline |
| 🔌 **Offline Mode** | Service Worker caches pages, provides basic triage without internet |
| 🗄️ **MongoDB Storage** | All consultations saved permanently for session continuity |
| 📄 **PDF Export** | Download full consultation report as a professional PDF |
| 📊 **Admin Dashboard** | Real-time analytics — symptom trends, regional data, severity charts |
| 🔒 **Rate Limiting** | API protected against abuse — 30 AI calls per minute |

### ♿ Accessibility Features
| Feature | Description |
|---------|-------------|
| 🔤 **Large Text Mode** | Toggle for elderly users — doubles all font sizes |
| 🔊 **Screen Reader Support** | Full ARIA labels, live regions, and focus management |
| ⌨️ **Keyboard Navigation** | Complete keyboard accessibility with visible focus indicators |
| 🎭 **Reduced Motion** | Respects `prefers-reduced-motion` — no animations for sensitive users |
| 🌓 **High Contrast** | Enhanced borders and text for `prefers-contrast: high` |

---

## 🖥️ Demo & Screenshots

### Home Page — Symptom Input
![Home Page](https://via.placeholder.com/800x500/07071a/6366f1?text=Symptom+Input+Screen)

### Analysis Results
![Results Page](https://via.placeholder.com/800x500/07071a/10b981?text=AI+Analysis+Results)

### Hospital Finder
![Hospital Finder](https://via.placeholder.com/800x500/07071a/06b6d4?text=Government+Hospital+Finder)

### Admin Dashboard
![Admin Dashboard](https://via.placeholder.com/800x500/07071a/8b5cf6?text=Admin+Analytics+Dashboard)

### Tamil Language Mode
![Tamil Mode](https://via.placeholder.com/800x500/07071a/f59e0b?text=Tamil+Language+Support)

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        BROWSER (PWA)                         │
│   React + Vite · Service Worker · Web Speech API             │
│   Tamil/Hindi/English UI · Glassmorphism Design              │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTP / REST API
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                   NODE.JS + EXPRESS                          │
│   Rate Limiting · CORS · PDF Generation · Session Mgmt      │
│                                                              │
│  ┌──────────────┐  ┌────────────────┐  ┌────────────────┐  │
│  │  /api/       │  │  /api/         │  │  /api/         │  │
│  │  symptoms    │  │  hospitals     │  │  admin/stats   │  │
│  │  /analyze    │  │  /:pincode     │  │                │  │
│  └──────┬───────┘  └───────┬────────┘  └────────────────┘  │
└─────────┼──────────────────┼──────────────────────────────┘
          │                  │
     ┌────▼────┐      ┌──────▼──────┐
     │  GROQ   │      │  India Post │
     │  API    │      │  Pincode    │
     │ Llama   │      │  API        │
     │ 3.3 70B │      └─────────────┘
     └────┬────┘
          │
     ┌────▼────────────────────────┐
     │         MONGODB              │
     │  Sessions · Analyses         │
     │  Doctor Opinions · PDF Logs  │
     └─────────────────────────────┘
```

---

## 🛠️ Tech Stack

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| ⚛️ React | 18.2 | UI Framework |
| ⚡ Vite | 5.x | Build tool (Node 24 compatible) |
| 🎨 CSS3 | - | Glassmorphism design with CSS variables |
| 📡 Axios | 1.6 | HTTP client |
| 🎙️ Web Speech API | Native | Voice input in Tamil/Hindi/English |
| 📱 Service Worker | Native | PWA + offline support |

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| 🟢 Node.js | 22.x | Runtime |
| 🚂 Express | 4.18 | Web framework |
| 🗄️ Mongoose | 8.x | MongoDB ODM |
| 🤖 OpenAI SDK | 4.24 | Groq API client |
| 📄 PDFKit | 0.15 | PDF report generation |
| 🔐 express-rate-limit | 7.x | API protection |

### AI & External APIs
| Service | Purpose | Cost |
|---------|---------|------|
| 🤖 Groq (Llama 3.3 70B) | AI symptom analysis | **FREE** |
| 📮 India Post API | Pincode → District/State | **FREE** |
| 🏥 PMJAY API | Ayushman Bharat eligibility | **FREE** |

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+ (tested on v22 and v24)
- MongoDB (local or [Atlas free tier](https://cloud.mongodb.com))
- Free Groq API key from [console.groq.com](https://console.groq.com)

### 1️⃣ Clone the repository
```bash
git clone https://github.com/YourUsername/ArogyaAI.git
cd ArogyaAI
```

### 2️⃣ Setup Backend
```bash
cd backend
npm install
```

Create your `.env` file:
```bash
cp .env.example .env
```

Edit `.env` with your values:
```env
PORT=5001
OPENAI_API_KEY=gsk_your_groq_key_here
MONGODB_URI=mongodb://localhost:27017/arogya_ai
```

### 3️⃣ Start Backend
```bash
node server.js
```
✅ You should see:
```
✅ MongoDB connected
🚀 ArogyaAI v4 backend → http://localhost:5001
```

### 4️⃣ Setup Frontend (new terminal)
```bash
cd frontend
npm install
npm start
```
✅ You should see:
```
VITE v5.x  ready in 800ms
➜  Local:   http://localhost:3000/
```

### 5️⃣ Open the app
```
http://localhost:3000
```

> 💡 **Get your free Groq API key** at [console.groq.com](https://console.groq.com) — No credit card needed!

---

## 📁 Project Structure

```
ArogyaAI/
│
├── 📁 backend/
│   ├── 📁 models/
│   │   └── 📄 Session.js          # MongoDB schema — sessions, analyses, doctor opinions
│   ├── 📄 server.js               # Express server — all API routes in one file
│   ├── 📄 package.json            # Backend dependencies
│   ├── 📄 .env.example            # Environment variables template
│   └── 📄 .env                    # ⚠️ Your secrets — never committed to git
│
├── 📁 frontend/
│   ├── 📁 public/
│   │   ├── 📄 manifest.json       # PWA manifest — app name, icons, theme
│   │   └── 📄 sw.js               # Service Worker — offline caching
│   ├── 📁 src/
│   │   ├── 📄 App.jsx             # Main React app — all pages and components
│   │   ├── 📄 App.css             # Complete stylesheet — glassmorphism design
│   │   └── 📄 main.jsx            # React entry point
│   ├── 📄 index.html              # Root HTML with PWA meta tags
│   ├── 📄 package.json            # Frontend dependencies
│   └── 📄 vite.config.js          # Vite config with backend proxy
│
├── 📄 .gitignore                  # Ignores node_modules, .env, dist
└── 📄 README.md                   # This file
```

---

## 🔌 API Reference

### Base URL
```
http://localhost:5001
```

### Endpoints

#### 🩺 Analyze Symptoms
```http
POST /api/symptoms/analyze
Content-Type: application/json

{
  "symptoms": "I have fever 102°F and headache for 2 days",
  "pincode": "636001",
  "sessionId": "optional-uuid",
  "bodyPart": "Head"
}
```

**Response:**
```json
{
  "sessionId": "uuid",
  "analysis": {
    "language": "en",
    "conditions": [
      { "name": "Viral Fever", "nameLocal": "Viral Fever", "probability": "High", "description": "..." }
    ],
    "severity": { "level": "moderate", "labelLocal": "Moderate", "recommendationLocal": "Visit CHC within 24 hours" },
    "disclaimer": "ArogyaAI is NOT a doctor..."
  },
  "hospitals": [...],
  "clinicInfo": { "facilityType": "CHC", "recommendation": "..." }
}
```

#### 💬 Follow-up Chat
```http
POST /api/symptoms/followup
{ "sessionId": "uuid", "message": "The fever started 3 days ago" }
```

#### 🏥 Hospital Finder
```http
GET /api/hospitals/636001?severity=moderate
```

#### 🛡️ Ayushman Check
```http
POST /api/ayushman/check
{ "name": "Ravi Kumar", "aadhaarLast4": "1234", "pincode": "636001" }
```

#### 👨‍⚕️ Doctor Opinions
```http
POST /api/doctor-opinions
{ "symptoms": "fever and headache", "analysis": {...}, "sessionId": "uuid" }
```

#### 📄 Export PDF
```http
GET /api/export/pdf/:sessionId
```

#### 📊 Admin Stats
```http
GET /api/admin/stats
```

#### 🔍 Session Trend
```http
GET /api/sessions/:sessionId/trend
```

#### ❤️ Health Check
```http
GET /health
```

---

## 🌐 Multilingual Support

ArogyaAI supports 3 languages natively — no external translation API needed.

| Language | Code | Detection Method | Voice Input |
|----------|------|-----------------|-------------|
| 🇬🇧 English | `en` | Default fallback | `en-IN` |
| 🇮🇳 Tamil | `ta` | Unicode U+0B80–U+0BFF | `ta-IN` |
| 🇮🇳 Hindi | `hi` | Unicode U+0900–U+097F | `hi-IN` |

**Language auto-detection** — when a user types in Tamil or Hindi, the app automatically detects the script and responds in the same language. No language selection needed.

**UI strings** — all buttons, labels, error messages, and disclaimers are translated in all 3 languages.

---

## ♿ Accessibility

ArogyaAI is built with accessibility as a first-class feature:

```
✅ ARIA labels on all interactive elements
✅ aria-live regions for screen reader announcements
✅ Skip-to-main-content link for keyboard users
✅ Visible focus indicators on all focusable elements
✅ Role attributes (main, nav, region, complementary, alert)
✅ Tab order follows visual layout
✅ Error messages announced via aria-live="polite"
✅ Loading states with aria-busy
✅ Large text mode (toggle in header)
✅ @media (prefers-reduced-motion) — disables all animations
✅ @media (prefers-contrast: high) — enhanced contrast
```

---

## 📱 PWA — Install on Phone

ArogyaAI is a **Progressive Web App** — it can be installed on any Android or iOS device.

### Android
1. Open `http://localhost:3000` in Chrome
2. Tap the **⬇ Install** button in the app header
3. Or tap Chrome menu → **"Add to Home Screen"**

### iOS (Safari)
1. Open `http://localhost:3000` in Safari
2. Tap the **Share** button (square with arrow)
3. Tap **"Add to Home Screen"**

### Offline Capabilities
| Feature | Online | Offline |
|---------|--------|---------|
| AI Analysis | ✅ Full | ⚠️ Basic fallback |
| Hospital Finder | ✅ Live data | ⚠️ Cached results |
| UI Navigation | ✅ | ✅ Fully cached |
| Emergency Numbers | ✅ | ✅ Always available |

---

## 🏥 Government Hospital Database

The app includes real hospital data for major districts. Currently covers:

| Pincode | District | Hospitals |
|---------|----------|-----------|
| 636001 | Salem, Tamil Nadu | 3 hospitals |
| 636111 | Omalur, Salem | 2 hospitals |
| 600001 | Chennai, Tamil Nadu | 2 hospitals |
| 641001 | Coimbatore, Tamil Nadu | 1 hospital |
| 110001 | New Delhi | 1 hospital |
| 400001 | Mumbai, Maharashtra | 1 hospital |

**For any other pincode** — the app uses the India Post API to get district/state and generates estimated facility names.

### To Add Your District
Edit `backend/server.js` — find `HOSPITALS_DB` and add:
```js
"YOUR_PINCODE": [
  {
    name: "Your District Hospital Name",
    type: "District Hospital",
    address: "Full address",
    phone: "0XXXX-XXXXXX",
    beds: 300,
    emergency: true,
    timings: "24/7",
    lat: 11.XXXX,
    lng: 78.XXXX,
    ayushman: true
  }
]
```

---

## 🛡️ Ayushman Bharat Integration

The Ayushman Bharat check uses the last 4 digits of Aadhaar for a **preliminary check**.

> ⚠️ **For production** — integrate with the official PMJAY API at `https://api.pmjay.gov.in/beneficiary`

**Current implementation** — demo logic for showcasing the feature.

**Real integration steps:**
1. Register at [pmjay.gov.in/developer](https://pmjay.gov.in)
2. Get API credentials
3. Replace the `checkAyushmanEligibility` function in `server.js` with real API call

---

## 📊 Admin Dashboard

Access the live admin dashboard at `http://localhost:3000` → click **📊** in header.

**Metrics tracked:**
- 📈 Total consultations
- 🔴 Urgent rate percentage
- 🌐 Language usage (EN/TA/HI)
- 🗺️ Top regions by pincode
- 💊 Most reported symptoms
- 🦠 Top diagnosed conditions
- 📅 Daily consultation trend (7 days)

**Auto-refreshes every 5 seconds** — real-time updates as patients use the app.

---

## 🔒 Security & Privacy

```
✅ API keys stored in .env — never in code
✅ .env is in .gitignore — never committed
✅ Rate limiting — 30 AI requests per minute per IP
✅ Input validation — all fields validated before processing
✅ Only last 4 digits of Aadhaar collected — never full Aadhaar
✅ Session deletion endpoint — GDPR-friendly data removal
✅ MongoDB session data encrypted at rest (Atlas)
✅ CORS restricted to localhost:3000 in development
```

---

## 🌍 Impact

ArogyaAI addresses a critical gap in Indian healthcare:

```
📊 600 million+ people in rural India lack easy healthcare access
🏥 1 doctor per 10,189 people in rural areas (WHO recommends 1:1000)
💰 47% of rural patients pay out-of-pocket — Ayushman Bharat helps
📱 500 million+ smartphone users in India — PWA reaches everyone
🗣️ 90 million Tamil speakers, 600 million Hindi speakers — served natively
```

### Why This Project Stands Out
- 🎯 **No AI health tool** currently supports Tamil input + pincode-based clinic finder
- 🆓 **100% free** for patients — Groq API is free, government hospitals are free
- 📴 **Works offline** — critical for areas with poor connectivity
- ♿ **Accessible** — designed for elderly and visually impaired users
- 🏥 **India-specific** — Ayushman Bharat, PHC/CHC hierarchy, Indian emergency numbers

---

## 🤝 Contributing

Contributions are welcome! Here's how to help:

```bash
# Fork the repo
# Create your feature branch
git checkout -b feature/add-telugu-support

# Make your changes
# Commit with clear message
git commit -m "feat: add Telugu language support"

# Push to your branch
git push origin feature/add-telugu-support

# Open a Pull Request
```

### Areas Where Help Is Needed
- [ ] 🌐 Add Telugu, Kannada, Malayalam language support
- [ ] 🏥 Add more district hospital data
- [ ] 🔗 Integrate real PMJAY API
- [ ] 📊 Add more regional disease alert data
- [ ] 🧪 Write unit tests
- [ ] 📱 Test on more mobile devices

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

```
MIT License — Free for personal and commercial use
✅ Use it  ✅ Modify it  ✅ Distribute it  ✅ Private use
```

---

## ⚠️ Medical Disclaimer

> **ArogyaAI is NOT a medical device and NOT a substitute for professional medical advice.**
>
> This tool provides **triage guidance only** — it helps users understand their symptoms and find appropriate care. It does **NOT** diagnose conditions, prescribe medications, or replace a qualified doctor.
>
> **Always consult a qualified medical professional** for diagnosis and treatment.
>
> **For emergencies:**
> - 🚑 **108** — Free ambulance (India)
> - 📞 **112** — National emergency
> - ☎️ **104** — Health helpline

---

<div align="center">

### Built with ❤️ for Rural India

**⚕️ ArogyaAI** · Free · Open Source · Accessible

[![GitHub stars](https://img.shields.io/github/stars/YourUsername/ArogyaAI?style=social)](https://github.com/YourUsername/ArogyaAI)
[![GitHub forks](https://img.shields.io/github/forks/YourUsername/ArogyaAI?style=social)](https://github.com/YourUsername/ArogyaAI)

*"Healthcare is a right, not a privilege."*

🌿 **ArogyaAI** — ஆரோக்யாAI — आरोग्यAI

</div>