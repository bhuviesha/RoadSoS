# RoadSOS — AI-Powered Emergency Road Safety Platform

RoadSOS is an AI-powered emergency platform that helps road accident victims and helpers get immediate assistance — finding nearby hospitals, police, ambulance, fuel stations, pharmacies, and towing services, while instantly notifying emergency contacts via email with live location.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite, Tailwind CSS, React Router, Axios, Lucide React |
| Backend | Python 3.10+, FastAPI, SQLAlchemy, SQLite, JWT Auth |
| AI Model | **xAI Grok 4.3** via Azure AI Foundry (agentic loop + tool calling) |
| Maps | **Azure Maps** (live map, POI search, reverse geocoding) |
| Email Alerts | **Azure Communication Services** (emergency contact notifications) |
| MCP Server | FastAPI tool server — bridges AI agent to Azure Maps |

---

## Default Login

| Field | Value |
|-------|-------|
| Email | `sanzaykeerthana@gmail.com` |
| Password | `abc@123` |

> This account is automatically created on first backend startup. Click **⚡ Use Default Account** on the login page to pre-fill the credentials instantly.

---

## Quick Start (One Command)

### Prerequisites
- **Node.js 18+** — [nodejs.org](https://nodejs.org)
- **Python 3.10+** — [python.org](https://python.org)

### Step 1 — Install dependencies (first time only)

**Backend:**
```bash
cd backend
py -3.11 -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn main:app --reload
```

**MCP Server:**
```bash
cd mcp-server
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

**Frontend:**
```bash
cd frontend
npm install
```

### Step 2 — Launch everything

Double-click **`start.bat`** in the project root, or run:
```bash
start.bat
```

`start.bat` automatically:
1. Reads all API keys from `config.env`
2. Generates `backend/.env`, `frontend/.env`, `mcp-server/.env`
3. Frees port 8000 if occupied
4. Starts MCP Server → Backend → Frontend in separate windows

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:8000 |
| API Docs (Swagger) | http://localhost:8000/docs |
| MCP Tool Server | http://localhost:8001 |

---

## Configuration

**All API keys live in one file: `config.env` (project root)**

```env
# Azure AI (Grok 4.3)
AZURE_AI_KEY=your_azure_ai_key
AZURE_AI_BASE_URL=https://your-resource.services.ai.azure.com/openai/v1
AZURE_AI_MODEL=grok-4.3

# Azure Maps (GPS, POI search, reverse geocoding)
AZURE_MAPS_KEY=your_azure_maps_key

# Azure Communication Services (email alerts)
AZURE_COMM_ENDPOINT=https://your-resource.communication.azure.com
AZURE_COMM_KEY=your_azure_comm_key
AZURE_COMM_SENDER=DoNotReply@your-domain.azurecomm.net

# App
SECRET_KEY=your-jwt-secret
DATABASE_URL=sqlite:///./roadsos.db
MCP_SERVER_URL=http://localhost:8001

# Frontend
VITE_API_BASE_URL=http://localhost:8000
VITE_EMAILJS_SERVICE_ID=your_emailjs_service
VITE_EMAILJS_TEMPLATE_ID=your_emailjs_template
VITE_EMAILJS_PUBLIC_KEY=your_emailjs_key
```

> **Note:** Never edit `backend/.env`, `frontend/.env`, or `mcp-server/.env` directly.
> They are auto-generated from `config.env` every time `start.bat` runs.

---

## Azure Services Setup

### 1. Azure AI Foundry (Grok 4.3)
1. Go to [Azure AI Foundry](https://ai.azure.com)
2. Create a project and deploy **xAI Grok 4.3**
3. Copy the endpoint URL and API key → paste into `config.env`

### 2. Azure Maps
1. Go to [Azure Portal](https://portal.azure.com) → Create **Azure Maps Account**
2. Go to **Authentication** → copy the **Primary Key**
3. Paste into `config.env` as `AZURE_MAPS_KEY`

### 3. Azure Communication Services (Email)
1. Go to Azure Portal → Create **Communication Services** resource
2. Add an **Email** channel → connect or create a free Azure domain
3. Copy the **Endpoint**, **Access Key**, and **Sender address**
4. Paste into `config.env`

---

## Features

### SOS Emergency System
- **Victim mode**: Click "I AM THE VICTIM" → GPS captured → email alerts sent instantly to all emergency contacts with live location + Google Maps link → nearby hospital and police located
- **Helper mode**: Fill incident form (description, severity, police toggle) → AI agent runs (Grok 4.3) → finds hospital, ambulance, police via tool calls → generates first-aid guidance

### Nearby Services
Live Azure Maps search for 8 categories within 10 km:
- Hospitals · Ambulance · Police Stations
- Towing (crane service) · Puncture / Tyre Shops
- Fuel / Petrol Stations · Pharmacies
- Roadside Recovery

Click any card → **Google Maps opens with directions from your exact location**

### Emergency Contacts
Add contacts (name, phone, email, relationship). When SOS is triggered as victim:
- Instant email with name, address, Google Maps link, time, action checklist
- Sent via Azure Communication Services

### AI Emergency Agent (Grok 4.3)
Agentic loop with tool calling. Calls all tools in one parallel batch:
- `get_live_location` → resolves GPS to address
- `find_nearby_hospital` → nearest hospital
- `find_ambulance` → nearest ambulance service
- `find_police_station` → nearest police station

Returns structured guidance: SITUATION | HOSPITAL | AMBULANCE | POLICE | FIRST AID | NEXT STEPS

### My Alerts
Every SOS automatically creates an incident report with AI guidance, severity, and location. View, expand AI guidance, or delete from the My Alerts tab.

---

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login → JWT token |
| GET | `/api/auth/me` | Get current user |
| PUT | `/api/auth/profile` | Update profile |
| PUT | `/api/auth/change-password` | Change password |

### Emergency Contacts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/contacts` | List all contacts |
| POST | `/api/contacts` | Add contact |
| PUT | `/api/contacts/{id}` | Update contact |
| DELETE | `/api/contacts/{id}` | Delete contact |

### Emergency
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/emergency/victim-alert` | Immediate alert (email + locate services) |
| POST | `/api/emergency/sos` | Full SOS (AI agent + email + save report) |
| POST | `/api/emergency/ai-agent` | Query AI agent directly |
| GET | `/api/emergency/nearby-services` | 8-category Azure Maps search |

### Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports` | List incident reports |
| DELETE | `/api/reports/{id}` | Delete report |

---

## MCP Tool Server

Runs on `:8001`. The AI agent calls these tools via HTTP POST during its agentic loop.

| Tool | Description |
|------|-------------|
| `find_nearby_hospital` | Azure Maps POI search for hospitals |
| `find_ambulance` | Azure Maps search for ambulance services |
| `find_police_station` | Azure Maps search for police stations |
| `get_live_location` | Reverse geocode GPS → human-readable address |
| `send_emergency_sms` | Simulated SMS (log only) |
| `notify_guardian` | Simulated guardian notification |

---

## Project Structure

```
RoadSOS/
├── config.env                  ← ALL API keys live here (edit this only)
├── start.bat                   ← Launch everything with one click
├── .gitignore
├── README.md
│
├── backend/
│   ├── main.py                 # FastAPI entry point, router registration
│   ├── start.bat               # Backend-only start (handles port conflicts)
│   ├── requirements.txt
│   ├── .env                    # Auto-generated by start.bat
│   └── app/
│       ├── database.py         # SQLAlchemy engine + session
│       ├── models/
│       │   ├── user.py         # User table
│       │   ├── contact.py      # EmergencyContact table
│       │   ├── report.py       # AccidentReport table
│       │   └── sos_log.py      # SOSLog table
│       ├── routes/
│       │   ├── auth.py         # Register, login, profile
│       │   ├── contacts.py     # Emergency contacts CRUD
│       │   ├── emergency.py    # SOS, victim-alert, nearby-services
│       │   ├── reports.py      # Incident reports
│       │   └── notifications.py
│       ├── services/
│       │   ├── ai_agent.py     # Grok 4.3 agentic loop + MCP tool calls
│       │   └── email_service.py # Azure Communication Services email
│       └── utils/
│           └── auth.py         # JWT creation + verification
│
├── mcp-server/
│   ├── server.py               # FastAPI MCP tool server (:8001)
│   ├── tools.py                # Tool implementations (Azure Maps)
│   ├── requirements.txt
│   └── .env                    # Auto-generated by start.bat
│
└── frontend/
    ├── .env                    # Auto-generated by start.bat
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx             # Router + lazy-loaded pages
        ├── pages/
        │   ├── Landing.jsx     # Public landing page
        │   ├── Login.jsx       # Login form
        │   ├── Register.jsx    # Registration form
        │   ├── Dashboard.jsx   # Main dashboard (map + quick actions)
        │   ├── SOSPage.jsx     # SOS emergency (victim/helper flow)
        │   ├── NearbyServicesPage.jsx  # 8-category service finder
        │   ├── EmergencyContacts.jsx   # Contacts management
        │   ├── AccidentReport.jsx      # My Alerts (incident history)
        │   ├── Profile.jsx     # Profile + settings
        │   └── AIAssistantPage.jsx     # AI chat interface
        ├── components/
        │   ├── Sidebar.jsx     # Desktop navigation
        │   ├── MobileNav.jsx   # Mobile bottom navigation
        │   ├── MapView.jsx     # Azure Maps interactive map
        │   ├── NearbyServices.jsx  # Dashboard services widget
        │   └── Toast.jsx       # Notification toasts
        ├── hooks/
        │   └── useLocationName.js  # GPS → address (Azure Maps + Nominatim)
        ├── services/
        │   └── api.js          # Axios client + API helpers
        └── context/
            ├── AuthContext.jsx # JWT auth state
            └── ThemeContext.jsx
```

---

## Distributing as ZIP

To share the project so anyone can run it immediately:

1. **Zip the entire `RoadSOS` folder** — `config.env` and `start.bat` are included
2. Recipient unzips the folder
3. Installs dependencies once (Step 1 above)
4. Double-clicks `start.bat` — everything runs automatically

To update API keys after distribution: edit only `config.env`, then re-run `start.bat`.
