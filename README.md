# Consultation Management System (AI-Powered)

This is a full-stack system for managing patients and their consultations, with an integration to generate AI-powered clinical summaries.

## Tech Stack
- **Backend**: Django 6, Django REST Framework, SQLite (local config), Pipenv
- **Frontend**: React 19, TypeScript, Vite, React Bootstrap, pnpm
- **AI Integration**: OpenAI (with a mock fallback if no API key is set)

## Prerequisites
- Node.js 22+ and `pnpm`
- Python 3.12+ and `pipenv`
- (Optional) Docker & docker-compose

---

## Running with Docker (Recommended)

1. Clone the repository
2. Provide your OpenAI API Key (optional):
   ```bash
   cp server/.env.example server/.env
   # Edit server/.env and add your OPENAI_API_KEY if desired
   ```
3. Run docker-compose:
   ```bash
   docker-compose up --build
   ```
4. Access the application:
   - Frontend: `http://localhost:5173`
   - Backend API Docs (Swagger): `http://localhost:8000/swagger/`

---

## Running Locally (Development Mode)

### 1. Backend Setup (`server/`)
```bash
cd server
pipenv install
cp .env.example .env  # Add your OPENAI_API_KEY
pipenv run python manage.py migrate
pipenv run python manage.py runserver
```

### 2. Frontend Setup (`client/`)
In a new terminal:
```bash
cd client
pnpm install
pnpm run dev
```

### 3. Verify
- Visit `http://localhost:5173` for the React app
- Visit `http://localhost:8000/swagger/` for API docs

---

## Assumptions Made
1. **Database**: SQLite is used by default for simplicity and local evaluation. (Easily swappable to PostgreSQL via `settings.py` `DATABASES`).
2. **AI Fallback**: The system does not crash if `OPENAI_API_KEY` is empty. Instead, `generate_summary` intelligently returns a structured **mock summary** containing the patient's symptoms and diagnosis to prove the end-to-end integration works under evaluation terms.
3. **Frontend Architecture**: Split into a true SPA standard (`client/`) decoupling it from the Django template engine, communicating via REST JSON APIs to fulfill "meaningful modern full-stack" criteria.
4. **Validation**: All DB-level required fields are respected by Django Models and DRF Serializers.
5. **No Auth**: Basic authentication was omitted as it was listed as an optional bonus, focusing instead on robust React/Typescript, Django REST APIs, AI fallback logic, and Docker.
