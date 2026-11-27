# Personal Digital Footprint Risk Advisor

> **Understand Your Digital Presence. Protect Your Online Identity.**

An academic **rule-based expert system** web application. It analyses a user's digital footprint through a 25-question assessment, runs a **forward-chaining inference engine** over a knowledge base of **34 IF-THEN cybersecurity rules**, calculates a documented **0–100 risk score**, and generates **personalized recommendations**, an interactive dashboard and a downloadable **PDF report**.

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Recharts, Lucide React, React Router |
| Backend | Python, Flask (REST API), Flask-CORS |
| Database | SQLite via SQLAlchemy ORM (created automatically) |
| Expert system | Knowledge base + forward-chaining inference engine + weighted scoring + recommendation engine |
| Reports | ReportLab PDF generation |

---

## 1. Prerequisites (Windows)

1. **Python 3.10 or newer** — https://www.python.org/downloads/ (tick **"Add python.exe to PATH"** during install)
2. **Node.js 18 or newer (LTS)** — https://nodejs.org/

Check in a new Command Prompt:

```bat
python --version
node --version
npm --version
```

---

## 2. Quick start (double-click)

1. Unzip the project, e.g. to `C:\Projects\digital-footprint-risk-advisor`.
2. Double-click **`start-backend.bat`** — first run creates a virtual environment, installs packages, copies `.env.example` to `.env`, and starts Flask on `http://127.0.0.1:5000`. Keep the window open.
3. Double-click **`start-frontend.bat`** — first run installs npm packages, then starts the app on `http://localhost:5173`.
4. Open **http://localhost:5173** in your browser.

---

## 3. Manual setup (exact commands)

Open **two** Command Prompt windows in the project folder.

### Terminal 1 — backend

```bat
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy ..\.env.example ..\.env
python app.py
```

Then edit `.env` and set `SECRET_KEY` to a long random value. Generate one with:

```bat
python -c "import secrets; print(secrets.token_hex(32))"
```

> PowerShell users: activate with `venv\Scripts\Activate.ps1`. If scripts are blocked, run
> `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once.

The SQLite database is created automatically at `backend/database/dfra.sqlite3` on first start.

### Terminal 2 — frontend

```bat
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**. Vite proxies every `/api` request to Flask on port 5000, so the session cookie works without extra setup.

### Run the automated tests

```bat
cd backend
venv\Scripts\activate
python -m pytest -v
```

19 tests cover registration, login/logout, password hashing, protected routes, data isolation between users, the full assessment flow, history/comparison, PDF download, the knowledge base and multiple expert-system scenarios.

### Production build (optional)

```bat
cd frontend
npm run build
npm run preview
```

---

## 4. Using the application

1. **Landing page** → *Start Risk Assessment* (you'll be asked to register or log in first).
2. **Register** with a name, email and password (min. 8 characters with a letter and a number).
3. **Assessment** — 5 steps (Social Media, Password Security, Online Privacy, Digital Activity, Data Exposure), 25 questions, each answered *Yes / No / Sometimes / Not Sure*, with a progress bar and a final review step. Answers are kept as a draft if you refresh.
4. **Results dashboard** — animated risk gauge, risk level, category cards, radar / bar / pie charts, inference summary (derived facts, cycles), identified vulnerabilities with their IF-THEN logic, and ranked recommendations.
5. **Download PDF Report** — from the results page, the dashboard or the history page.
6. **History** — every assessment with score, level and change; a trend line; and a side-by-side comparison of any two assessments.
7. **Knowledge Base** — explains digital footprints, expert systems, knowledge bases, inference engines, forward chaining, the scoring formula and lists every rule (searchable).

---

## 5. Project structure

```
digital-footprint-risk-advisor/
├── backend/
│   ├── app.py                     # Flask app factory, config, CORS, DB auto-init
│   ├── models.py                  # SQLAlchemy models (6 tables)
│   ├── services.py                # Saves results, serializes assessments, comparisons
│   ├── routes/
│   │   ├── auth.py                # register / login / logout / me + login_required
│   │   ├── assessment.py          # questions, submit, history, detail, dashboard
│   │   ├── knowledge.py           # knowledge-base endpoint
│   │   └── report.py              # PDF report endpoint
│   ├── expert_system/
│   │   ├── knowledge_base.py      # questions, facts, weights, 34 IF-THEN rules
│   │   ├── inference_engine.py    # forward-chaining engine with explanation trace
│   │   ├── risk_scoring.py        # documented weighted scoring formula
│   │   └── recommendation_engine.py
│   ├── reports/pdf_generator.py   # ReportLab report
│   ├── database/                  # SQLite file is created here
│   ├── tests/                     # pytest suite
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/            # Layout/sidebar, RiskGauge, ResultView, UI kit
│   │   ├── pages/                 # Landing, Auth, Dashboard, Assessment, Results, History, KnowledgeBase
│   │   ├── services/              # API client, auth context, risk helpers
│   │   ├── charts/                # Recharts radar, bar, pie, trend line
│   │   ├── styles/index.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html, vite.config.js, tailwind.config.js, package.json
├── start-backend.bat / start-frontend.bat
├── .env.example
└── README.md
```

---

## 6. The expert system

### 6.1 Knowledge base (`knowledge_base.py`)
* **25 questions** in 5 categories. Each question is a **fact** (e.g. `password_reuse`) with a **polarity** (`risk` = "Yes" is risky; `protective` = "Yes" is good, e.g. 2FA) and a **weight** from 1–5.
* **34 production rules** — 24 based directly on answers and 10 **chained rules** that only fire on facts *derived by other rules*. Each rule has an ID, name, category, severity (Low / Medium / High / Critical), IF conditions, THEN conclusion, asserted facts, explanation, and linked recommendations.

Example rules (as implemented):

```
R01  IF public_profile = Yes/Sometimes AND location_sharing = Yes/Sometimes
     THEN risk_category = High, risk_type = Location Privacy Risk, assert location_exposed
R06  IF password_reuse = Yes/Sometimes
     THEN risk_category = High, risk_type = Password Security Risk, assert credential_weakness
R08  IF two_factor_auth = No/Not Sure AND password_reuse = Yes/Sometimes
     THEN risk_category = Critical, risk_type = Account Compromise Risk
R17  IF click_unknown_links = Yes          THEN High, Phishing Risk
R02  IF public_contact_info = Yes/Sometimes THEN Medium, Personal Information Exposure
R20  IF network_exposure = TRUE (derived) AND untrusted_downloads = Yes/Sometimes
     THEN High, Network Security Risk
R23  IF old_accounts_active = Yes/Sometimes/Not Sure THEN Medium, Unmanaged Digital Identity Risk
R25  IF suspicious_login_alerts = Yes      THEN Critical, Possible Account Compromise
R30  IF breach_exposure = TRUE AND credential_weakness = TRUE   (chained)
     THEN Critical, Credential Stuffing Risk
```

The complete list is visible in the app's **Knowledge Base** page and at `GET /api/knowledge-base`.

### 6.2 Inference engine — forward chaining (`inference_engine.py`)
1. Receive answers → validate → convert into **facts** in working memory.
2. **Match**: find every unfired rule whose conditions are all true (the agenda).
3. **Conflict resolution**: order the agenda by severity (Critical first), then rule ID.
4. **Fire**: record the conclusion and matched facts; **assert** new derived facts.
5. Repeat from step 2 (a new *cycle*) until no rule fires (fixed point).
6. Return fired rules, derived facts and a cycle-by-cycle trace (explanation facility).

### 6.3 Risk scoring (`risk_scoring.py`)

1. **Answer exposure** e(q) ∈ [0,1]
   * risk questions: Yes 1.0 · Sometimes 0.6 · Not Sure 0.5 · No 0
   * protective questions: No 1.0 · Not Sure 0.7 · Sometimes 0.5 · Yes 0
2. **Category behavioural exposure** B(c) = 100 × Σ(w·e) / Σw
3. **Rule pressure** P = 100 × (1 − e^(−points/60)), points: Low 3 · Medium 6 · High 10 · Critical 15
4. **Overall score** = 0.6 × Σ(W_c · B(c)) + 0.4 × P, with category weights
   Password 25% · Data Exposure 22% · Digital Activity 20% · Social Media 18% · Privacy 15%
5. **Critical override**: any Critical rule ⇒ score ≥ 61.
6. **Category score** = 0.6 × B(c) + 0.4 × 100 × (1 − e^(−points_c/25)).

| Score | Level |
|---|---|
| 0–20 | Very Low Risk |
| 21–40 | Low Risk |
| 41–60 | Moderate Risk |
| 61–80 | High Risk |
| 81–100 | Critical Risk |

The formula is deterministic — identical answers always give identical scores, and nothing is random or hard-coded.

Sample verified outcomes:

| Scenario | Score | Level | Rules fired |
|---|---|---|---|
| All safe answers | 0 | Very Low | 0 |
| Only "suspicious login alerts = Yes" | 61 | High (critical override) | 1 |
| Password reuse + no 2FA | 61 | High | 3 |
| "Not Sure" to everything | 59 | Moderate | 10 |
| "Sometimes" to everything | 72 | High | 20 |
| All risky answers | 100 | Critical | 33 (2 cycles) |

### 6.4 Recommendation engine (`recommendation_engine.py`)
Each fired rule references recommendation keys. The engine de-duplicates them, assigns each the priority of the most severe rule that triggered it, and sorts by priority. Each recommendation shows which rules triggered it.

---

## 7. REST API

All responses are JSON (except the PDF). Authenticated endpoints return **401** without a valid session.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/register` | – | `{name, email, password}` → 201 / 400 / 409 |
| POST | `/api/login` | – | `{email, password}` → 200 / 401 |
| POST | `/api/logout` | – | Clears the session |
| GET | `/api/me` | ✔ | Current user |
| GET | `/api/dashboard` | ✔ | Stats, trend and latest full result |
| GET | `/api/assessment/questions` | ✔ | Questionnaire definition |
| POST | `/api/assessment` | ✔ | `{answers: {question_id: "yes"\|"no"\|"sometimes"\|"not_sure"}}` → 201 full result |
| GET | `/api/assessment/history` | ✔ | All of the user's assessments with change vs previous |
| GET | `/api/assessment/<id>` | ✔ | Full result (404 if it belongs to someone else) |
| GET | `/api/report/<id>` | ✔ | PDF download |
| GET | `/api/knowledge-base` | – | Rules, categories, scoring parameters |
| GET | `/api/health` | – | Health check |

---

## 8. Database design (SQLite)

| Table | Purpose | Relationships |
|---|---|---|
| `users` | Accounts (hashed passwords) | 1 → many assessments |
| `assessments` | One completed assessment | belongs to user; has answers, result, rules, recommendations |
| `assessment_answers` | 25 answers per assessment | many → 1 assessment |
| `risk_results` | Overall + 5 category scores, breakdown, inference trace | 1 → 1 assessment |
| `triggered_rules` | Rules fired, severity, matched facts, cycle | many → 1 assessment |
| `recommendations` | Ranked recommendations with triggering rules | many → 1 assessment |

---

## 9. Security measures

* Passwords hashed with Werkzeug (scrypt / PBKDF2 with salt); never stored in plain text.
* Server-side input validation for every endpoint; request size limit 64 KB.
* Signed, **HTTP-only, SameSite=Lax** session cookies with an expiry (`SESSION_HOURS`).
* `login_required` protection; every assessment/report query is filtered by the logged-in user's ID, so users cannot see each other's data.
* Secrets come from environment variables (`.env`), CORS is restricted to configured origins.
* The assessment never asks for real passwords, OTPs or financial details, and answers are never sent to external services.

---

## 10. Troubleshooting

| Problem | Fix |
|---|---|
| "Cannot reach the server" in the app | Make sure the backend window is running on port 5000. |
| `python` not recognised | Reinstall Python with "Add to PATH", or use `py` instead of `python`. |
| Port 5000 already in use | Set `FLASK_PORT=5001` in `.env` and change the proxy target in `frontend/vite.config.js`. |
| Logged out after restarting backend | Set a fixed `SECRET_KEY` in `.env`. |
| Reset all data | Stop the backend and delete `backend/database/dfra.sqlite3`. |

*Educational guidance tool — not a substitute for a professional security audit.*
