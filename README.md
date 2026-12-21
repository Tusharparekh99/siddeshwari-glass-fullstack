# Siddeshwari Glass & Aluminium Co. — Full-Stack Application

Full-stack business website, interactive calculators, quotation/invoice workflow, project portfolio, and Admin & CRM portal for **Siddeshwari Glass & Aluminium Co.**

## Tech Stack
- **Frontend:** React 18, Vite (`npm`), HTML5, CSS3
- **Backend:** Java 17, Spring Boot 3.3, Spring Data MongoDB
- **Database:** MongoDB Atlas
- **Deployment:** Docker (Render / Koyeb) + Vercel / GitHub Pages

## Folder Structure
```text
siddeshwari-glass-fullstack/
├── backend/    # Java 17 Spring Boot REST API + MongoDB + Dockerfile
└── frontend/   # React 18 + Vite UI (Public Website + Admin & CRM Portal)
```

## Run Locally

### 1. Start Backend (`backend/`)
```powershell
cd backend
$env:SPRING_DATA_MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/siddeshwari_db?retryWrites=true&w=majority"
mvn spring-boot:run
```

### 2. Start Frontend (`frontend/`)
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

## Free Deployment
1. **Backend (Render / Koyeb):** Connect this repository, set **Root Directory** to `backend`, **Runtime** to `Docker`, and configure `SPRING_DATA_MONGODB_URI`, `ALLOWED_ORIGIN`, and `AUTH_SECRET`.
2. **Frontend (Vercel):** Connect this repository, set **Root Directory** to `frontend`, and configure `VITE_API_URL` to your live backend HTTPS URL.
