# Broekhin ICT - Reserverings- en Formulierensysteem

Webapplicatie voor het reserveren van ICT-middelen en beheren van formulieren bij BC Broekhin.

## Functies

### Eindgebruikers (docenten)
- ICT-middelen reserveren (laptopkarren, beamers, computerruimtes, tablets)
- Formulieren invullen die door de beheerder zijn aangemaakt
- Beschikbaarheid bekijken per datum

### Beheerder (Martin / TOA ICT)
- Dashboard met statistieken
- ICT-resources beheren (toevoegen, bewerken, deactiveren)
- Reserveringen inzien en beheren
- Formulieren aanmaken met drag & drop veldenbouwer
- Rapportages genereren met filters
- Exporteren naar CSV en Excel

## Vereisten

- [Node.js](https://nodejs.org/) versie 18 of hoger
- npm (wordt meegeleverd met Node.js)

## Installatie

### 1. Repository klonen

```bash
git clone https://github.com/JOUW-USERNAME/broekhin-ict.git
cd broekhin-ict
```

### 2. Dependencies installeren

```bash
# Server dependencies
cd server
npm install

# Client dependencies
cd ../client
npm install
```

### 3. Server starten

```bash
# Vanuit de hoofdmap
cd server
npm start
```

De server draait nu op `http://localhost:3001`.

### 4. Frontend starten (development)

Open een nieuw terminalvenster:

```bash
cd client
npm run dev
```

De frontend draait nu op `http://localhost:5173`.

## Productie deployment (schoolserver)

### Frontend bouwen

```bash
cd client
npm run build
```

Dit maakt een `dist/` map aan. De server serveert deze automatisch.

### Server starten in productie

```bash
cd server
npm start
```

De complete applicatie is nu bereikbaar op `http://localhost:3001`.

### Als achtergrondproces draaien (Linux/Mac)

```bash
# Installeer pm2 globaal (eenmalig)
npm install -g pm2

# Start de server met pm2
cd server
pm2 start index.js --name broekhin-ict

# Automatisch starten bij herstart
pm2 startup
pm2 save
```

## Standaard inloggegevens

| Gebruikersnaam | Wachtwoord |
|---|---|
| admin | admin123 |

**Belangrijk:** Wijzig het wachtwoord na eerste login via de admin-interface!

## Projectstructuur

```
broekhin-ict/
├── client/                # React frontend (Vite)
│   └── src/
│       ├── pages/         # Pagina-componenten
│       ├── api.js         # API communicatie
│       ├── App.jsx        # Routing & layouts
│       └── App.css        # Styling
├── server/                # Node.js backend (Express)
│   ├── routes/            # API endpoints
│   │   ├── auth.js        # Authenticatie
│   │   ├── reservations.js # Reserveringen & resources
│   │   ├── forms.js       # Formulieren & inzendingen
│   │   └── reports.js     # Rapportages & export
│   ├── middleware/
│   │   └── auth.js        # JWT middleware
│   ├── db.js              # SQLite database
│   └── index.js           # Server entry point
└── README.md
```

## API Endpoints

### Publiek
- `GET /api/reservations/resources` - Beschikbare resources
- `GET /api/reservations/availability?resource_id=&date=` - Beschikbaarheid
- `POST /api/reservations` - Reservering aanmaken
- `GET /api/forms/public` - Actieve formulieren
- `GET /api/forms/public/:id` - Formulier definitie
- `POST /api/forms/submit/:id` - Formulier indienen

### Admin (JWT vereist)
- `POST /api/auth/login` - Inloggen
- `GET /api/reports/stats` - Dashboard statistieken
- `GET /api/reports/reservations` - Rapportage reserveringen
- `GET /api/reports/export/reservations?format=csv|xlsx` - Export
- `GET /api/reports/export/submissions?format=csv|xlsx` - Export

## Technologie

- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **Database:** SQLite (geen aparte database server nodig)
- **Auth:** JWT tokens
- **Export:** XLSX library voor CSV/Excel
