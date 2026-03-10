<div align="center">

# नागरिक · Nagrik

**Civic Issue Reporting Platform for Delhi, India**

*Empowering every citizen — regardless of literacy — to report and track civic issues*

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React Native](https://img.shields.io/badge/React_Native-61DAFB?style=flat-square&logo=react&logoColor=black)](https://reactnative.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Expo](https://img.shields.io/badge/Expo-000020?style=flat-square&logo=expo&logoColor=white)](https://expo.dev/)

</div>

---

## What is Nagrik?

Nagrik lets Delhi citizens geo-tag civic problems — potholes, garbage piles, broken streetlights, sewage leaks — using their phone camera and voice. The platform automatically:

1. **Analyzes** the photo using on-device AI (Moondream)
2. **Transcribes** Hindi voice notes (Whisper)
3. **Generates** a formal complaint letter (Groq / LLaMA 3.3)
4. **Routes** it to the correct government department (MCD, PWD, DJB, etc.)

No typing required. Works for anyone with a smartphone.

---

## Screenshots

> Coming soon — add your app screenshots here

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native + Expo SDK 54 |
| Backend | Node.js + TypeScript + Express |
| Database | PostgreSQL + Drizzle ORM |
| AI — Vision | Moondream via Ollama (local, M1 GPU) |
| AI — Speech | OpenAI Whisper (small model, Hindi) |
| AI — Text | Groq API (LLaMA 3.3-70b-versatile) |
| Media Storage | Cloudinary |
| Maps | React Native Maps |

---

## Project Structure

```
nagrik/
├── apps/
│   ├── backend/                 # Node.js + TypeScript API
│   │   ├── src/
│   │   │   ├── controllers/     # Request handlers
│   │   │   ├── db/              # Drizzle schema + connection
│   │   │   ├── middleware/       # Auth, file upload
│   │   │   ├── routes/          # API routes
│   │   │   └── services/        # AI pipeline, Cloudinary
│   │   ├── .env.example
│   │   └── package.json
│   │
│   └── nagrik-mobile/           # React Native + Expo app
│       ├── src/
│       │   ├── screens/         # All app screens
│       │   ├── context/         # Auth context
│       │   ├── services/        # API client
│       │   └── constants/       # Theme, colors
│       ├── .env.example
│       └── package.json
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+
- [Ollama](https://ollama.com/) (for local AI image analysis)
- Python 3.9+ with `openai-whisper` installed
- Expo Go app on your phone (iOS or Android)

### 1. Clone the repo

```bash
git clone https://github.com/YOUR_USERNAME/nagrik.git
cd nagrik
```

### 2. Backend setup

```bash
cd apps/backend

# Install dependencies
npm install

# Copy env file and fill in your values
cp .env.example .env

# Run database migrations
npx drizzle-kit push

# Start the server
npx ts-node src/index.ts
```

### 3. Mobile setup

```bash
cd apps/nagrik-mobile

# Install dependencies
npm install

# Copy env file and set your machine's local IP
cp .env.example .env
# Edit .env: EXPO_PUBLIC_API_URL=http://YOUR_LOCAL_IP:8000

# Start Expo
npx expo start
```

Scan the QR code with Expo Go on your phone. Make sure your phone and Mac are on the same Wi-Fi network.

### 4. AI setup

```bash
# Install and start Ollama
brew install ollama
ollama serve

# Pull the Moondream vision model
ollama pull moondream

# Install Whisper for Hindi audio transcription
pip3 install openai-whisper

# Create output directory for transcriptions
mkdir -p /tmp/whisper-output
```

### 5. Run everything

Open 3 terminal tabs:

```bash
# Tab 1 — Ollama
ollama serve

# Tab 2 — Backend
cd apps/backend && npx ts-node src/index.ts

# Tab 3 — Mobile
cd apps/nagrik-mobile && npx expo start
```

---

## Environment Variables

### Backend (`apps/backend/.env`)

```env
PORT=8000
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/nagrik_db
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
GROQ_API_KEY=your_groq_api_key
OLLAMA_BASE_URL=http://127.0.0.1:11434
```

Get your keys:
- **Cloudinary**: [console.cloudinary.com](https://console.cloudinary.com)
- **Groq**: [console.groq.com](https://console.groq.com) (free tier available)

### Mobile (`apps/nagrik-mobile/.env`)

```env
EXPO_PUBLIC_API_URL=http://YOUR_LOCAL_IP:8000
```

Find your local IP with: `ipconfig getifaddr en0` (Mac) or `hostname -I` (Linux)

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/complaints` | Submit a new complaint (multipart: image + audio clips) |
| `GET` | `/api/complaints` | Fetch all complaints for a user |

---

## Department Routing

Nagrik automatically routes complaints to the correct Delhi government department:

| Department | Issue Types |
|-----------|-------------|
| Public Works Department (PWD) | Roads, potholes, footpaths, dividers |
| Delhi Jal Board (DJB) | Water, sewage, drainage, flooding |
| Municipal Corporation of Delhi (MCD) | Garbage, waste, sanitation |
| BSES / TPDDL | Electricity, streetlights, power |
| Delhi Development Authority (DDA) | Parks, trees, green areas |
| Delhi Traffic Police | Traffic signals, signs |

---

## Roadmap

- [x] MVP mobile app with photo + audio complaint submission
- [x] AI pipeline: image analysis + Hindi transcription + formal complaint generation
- [x] Department auto-routing
- [x] Complaint detail screen with AI results
- [x] Interactive map with tap-to-pin
- [ ] Firebase phone OTP authentication (production)
- [ ] Government department dashboard (MCD, PWD, DJB portals)
- [ ] Push notifications for status updates
- [ ] Multi-city support (Mumbai, Bengaluru)
- [ ] Open source contributor onboarding
- [ ] Docker Compose for easy local setup
- [ ] Scale to 1L+ users

---

## Contributing

Contributions are welcome! This project is being built toward a fully open-source civic platform.

1. Fork the repo
2. Create your branch: `git checkout -b feat/your-feature`
3. Commit your changes: `git commit -m 'feat: add your feature'`
4. Push to the branch: `git push origin feat/your-feature`
5. Open a Pull Request

Please read `CONTRIBUTING.md` before submitting PRs (coming soon).

---

## Known Limitations

- Firebase phone auth requires a custom Expo dev build (EAS) — currently using mock auth for development
- Ollama/Moondream requires a local machine with sufficient RAM (8GB+ recommended)
- Whisper transcription can take 10–30s depending on audio length and hardware

---

## License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">

Built with ❤️ for Delhi's citizens · **Nagrik** · नागरिक

</div>