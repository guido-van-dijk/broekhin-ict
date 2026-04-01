const express = require('express');
const fs = require('fs');
const path = require('path');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const SETTINGS_FILE = path.join(__dirname, '..', 'settings.json');

const DEFAULTS = { appName: 'Broekhin ICT' };

function readSettings() {
  try {
    return { ...DEFAULTS, ...JSON.parse(fs.readFileSync(SETTINGS_FILE, 'utf8')) };
  } catch {
    return { ...DEFAULTS };
  }
}

function writeSettings(data) {
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(data, null, 2));
}

// Publiek: naam ophalen
router.get('/', (req, res) => {
  res.json(readSettings());
});

// Admin: instellingen bijwerken
router.put('/', authenticateToken, (req, res) => {
  const current = readSettings();
  const updated = { ...current, ...req.body };
  writeSettings(updated);
  res.json(updated);
});

module.exports = router;
