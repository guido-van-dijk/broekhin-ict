# Projectcontext: ICT Reserverings- en Formulierensysteem

Dit bestand beschrijft het volledige project zodat je het kunt gebruiken als context in AI-tools (Claude, ChatGPT, Gemini, etc.) om verder te ontwikkelen.

## Doel

Een webapplicatie voor een school (oorspronkelijk BC Broekhin) waarmee:
- **Docenten** ICT-middelen kunnen reserveren en formulieren invullen (zonder login)
- **De TOA ICT (beheerder)** resources beheert, formulieren aanmaakt, rapportages genereert en exporteert (met login)

## Tech Stack

| Component | Technologie | Versie |
|---|---|---|
| Frontend | React + Vite | React 19, Vite 8 |
| Backend | Node.js + Express | Express 5 |
| Database | SQLite | via better-sqlite3 |
| Auth | JWT | jsonwebtoken |
| Export | XLSX | xlsx package |
| Routing | React Router | v7 |

## Projectstructuur

```
/client                        # React frontend
  /src
    App.jsx                    # Routing, layouts, AppContext (app-naam)
    App.css                    # Alle styling
    api.js                     # API helper + downloadExport functie
    /pages
      ReservationPage.jsx      # Publiek: ICT-middel reserveren
      PublicFormList.jsx        # Publiek: lijst actieve formulieren
      PublicFormPage.jsx        # Publiek: formulier invullen
      AdminLogin.jsx           # Admin: login pagina
      AdminDashboard.jsx       # Admin: dashboard met statistieken
      AdminResources.jsx       # Admin: resources CRUD
      AdminReservations.jsx    # Admin: reserveringen beheren
      FormBuilder.jsx          # Admin: formulieren aanmaken/bewerken
      FormSubmissions.jsx      # Admin: inzendingen per formulier
      Reports.jsx              # Admin: rapportages + CSV/Excel export
      AdminSettings.jsx        # Admin: app-naam + wachtwoord wijzigen
      Onboarding.jsx           # Admin: handleiding/onboarding

/server                        # Node.js backend
  index.js                     # Express app, routes, static serving
  db.js                        # SQLite schema, migraties, seed admin
  /middleware
    auth.js                    # JWT verificatie middleware
  /routes
    auth.js                    # POST /login, GET /me, PUT /password
    reservations.js            # Resources CRUD + reserveringen CRUD
    forms.js                   # Formulier definities + inzendingen CRUD
    reports.js                 # Rapportages, statistieken, CSV/Excel export
    settings.js                # App-instellingen (naam) via settings.json
```

## Database Schema (SQLite)

```sql
-- Admin accounts
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,  -- bcrypt
  role TEXT DEFAULT 'admin',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ICT-middelen (laptopkarren, beamers, etc.)
CREATE TABLE resources (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  type TEXT NOT NULL,           -- Laptopkar, Beamer, Computerruimte, Tablet, Overig
  description TEXT,
  available INTEGER DEFAULT 1,  -- 1=beschikbaar, 0=niet beschikbaar
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Reserveringen
CREATE TABLE reservations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  resource_id INTEGER NOT NULL,
  reserver_name TEXT NOT NULL,
  reserver_email TEXT,
  date TEXT NOT NULL,           -- YYYY-MM-DD
  start_time TEXT NOT NULL,     -- HH:MM
  end_time TEXT NOT NULL,       -- HH:MM
  status TEXT DEFAULT 'confirmed',  -- confirmed, cancelled
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (resource_id) REFERENCES resources(id)
);

-- Generieke formulier definities
CREATE TABLE form_definitions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  fields TEXT NOT NULL,         -- JSON array van veld-objecten
  active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Formulier inzendingen
CREATE TABLE form_submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  form_id INTEGER NOT NULL,
  data TEXT NOT NULL,           -- JSON object met veld-waarden
  submitted_by TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (form_id) REFERENCES form_definitions(id)
);
```

### Formulier veld-structuur (JSON in form_definitions.fields)

```json
[
  {
    "name": "naam_docent",
    "label": "Naam docent",
    "type": "text",            // text, textarea, number, email, date, time, dropdown, checkbox
    "required": true,
    "placeholder": "",
    "options": [],             // alleen bij type=dropdown
    "checkboxLabel": ""        // alleen bij type=checkbox
  }
]
```

## API Endpoints

### Publiek (geen auth)
| Methode | Endpoint | Beschrijving |
|---|---|---|
| GET | `/api/reservations/resources` | Beschikbare resources |
| GET | `/api/reservations/availability?resource_id=&date=` | Bezette tijdslots |
| POST | `/api/reservations` | Nieuwe reservering |
| GET | `/api/forms/public` | Actieve formulieren |
| GET | `/api/forms/public/:id` | Formulier definitie |
| POST | `/api/forms/submit/:id` | Formulier indienen |
| GET | `/api/settings` | App-instellingen (naam) |

### Admin (JWT Bearer token vereist)
| Methode | Endpoint | Beschrijving |
|---|---|---|
| POST | `/api/auth/login` | Inloggen, retourneert JWT |
| GET | `/api/auth/me` | Huidige gebruiker |
| PUT | `/api/auth/password` | Wachtwoord wijzigen |
| GET | `/api/reservations` | Alle reserveringen (met filters) |
| PUT | `/api/reservations/:id` | Status wijzigen |
| DELETE | `/api/reservations/:id` | Verwijderen |
| GET | `/api/reservations/resources/all` | Alle resources (incl. inactief) |
| POST | `/api/reservations/resources` | Resource toevoegen |
| PUT | `/api/reservations/resources/:id` | Resource bewerken |
| DELETE | `/api/reservations/resources/:id` | Resource verwijderen |
| GET | `/api/forms` | Alle formulieren |
| POST | `/api/forms` | Formulier aanmaken |
| PUT | `/api/forms/:id` | Formulier bewerken |
| DELETE | `/api/forms/:id` | Formulier + inzendingen verwijderen |
| GET | `/api/forms/:id/submissions` | Inzendingen per formulier |
| GET | `/api/reports/stats` | Dashboard statistieken |
| GET | `/api/reports/reservations` | Rapportage reserveringen |
| GET | `/api/reports/submissions` | Rapportage inzendingen |
| GET | `/api/reports/export/reservations?format=csv\|xlsx` | Export |
| GET | `/api/reports/export/submissions?format=csv\|xlsx` | Export |
| PUT | `/api/settings` | App-instellingen bijwerken |

## Architectuur keuzes

- **SQLite** - geen aparte database server nodig, alles in 1 bestand
- **JWT (8 uur)** - stateless auth, token in localStorage
- **Express 5** - wildcard routes gebruiken `/{*splat}` syntax (niet `*`)
- **Vite proxy** - in development proxied `/api` naar `localhost:3001`
- **Productie** - `npm run build` in client, server serveert `client/dist/`
- **App-naam configureerbaar** - opgeslagen in `server/settings.json`, geladen via React Context
- **Overlap-detectie** - reserveringen worden gecontroleerd op tijdsoverlap

## Installatie & deployment

```bash
# Dependencies
cd server && npm install
cd ../client && npm install

# Development
cd server && npm start          # Backend op :3001
cd client && npm run dev        # Frontend op :5173

# Productie
cd client && npm run build
cd ../server && npm start       # Alles op :3001

# Als service (pm2)
npm install -g pm2
cd server && pm2 start index.js --name app
pm2 startup && pm2 save
```

## Standaard login
- Gebruikersnaam: `admin`
- Wachtwoord: `admin123`
- Wordt automatisch aangemaakt bij eerste start

## GitHub
Repository: https://github.com/guido-van-dijk/broekhin-ict

## Mogelijke uitbreidingen

- E-mail notificaties bij reserveringen
- Meerdere admin-accounts beheren
- Recurring reserveringen (wekelijks)
- Kalenderweergave voor reserveringen
- Dark mode
- LDAP/Active Directory koppeling voor schoolaccounts
