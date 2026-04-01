const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Publiek: beschikbare resources ophalen
router.get('/resources', (req, res) => {
  const resources = db.prepare('SELECT * FROM resources WHERE available = 1 ORDER BY type, name').all();
  res.json(resources);
});

// Publiek: reserveringen voor een bepaalde datum ophalen
router.get('/availability', (req, res) => {
  const { resource_id, date } = req.query;
  const reservations = db.prepare(
    'SELECT id, start_time, end_time, status FROM reservations WHERE resource_id = ? AND date = ? AND status != ?'
  ).all(resource_id, date, 'cancelled');
  res.json(reservations);
});

// Publiek: nieuwe reservering maken
router.post('/', (req, res) => {
  const { resource_id, reserver_name, reserver_email, date, start_time, end_time, notes } = req.body;

  if (!resource_id || !reserver_name || !date || !start_time || !end_time) {
    return res.status(400).json({ error: 'Vul alle verplichte velden in' });
  }

  // Check overlap
  const overlap = db.prepare(`
    SELECT id FROM reservations
    WHERE resource_id = ? AND date = ? AND status != 'cancelled'
    AND start_time < ? AND end_time > ?
  `).get(resource_id, date, end_time, start_time);

  if (overlap) {
    return res.status(409).json({ error: 'Dit tijdslot is al gereserveerd' });
  }

  const result = db.prepare(
    'INSERT INTO reservations (resource_id, reserver_name, reserver_email, date, start_time, end_time, notes) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(resource_id, reserver_name, reserver_email, date, start_time, end_time, notes);

  res.status(201).json({ id: result.lastInsertRowid, message: 'Reservering aangemaakt' });
});

// Admin: alle reserveringen ophalen met filters
router.get('/', authenticateToken, (req, res) => {
  const { start_date, end_date, resource_id, status } = req.query;
  let query = `
    SELECT r.*, res.name as resource_name, res.type as resource_type
    FROM reservations r
    JOIN resources res ON r.resource_id = res.id
    WHERE 1=1
  `;
  const params = [];

  if (start_date) { query += ' AND r.date >= ?'; params.push(start_date); }
  if (end_date) { query += ' AND r.date <= ?'; params.push(end_date); }
  if (resource_id) { query += ' AND r.resource_id = ?'; params.push(resource_id); }
  if (status) { query += ' AND r.status = ?'; params.push(status); }

  query += ' ORDER BY r.date DESC, r.start_time';
  res.json(db.prepare(query).all(...params));
});

// Admin: reservering status wijzigen
router.put('/:id', authenticateToken, (req, res) => {
  const { status } = req.body;
  db.prepare('UPDATE reservations SET status = ? WHERE id = ?').run(status, req.params.id);
  res.json({ message: 'Reservering bijgewerkt' });
});

// Admin: reservering verwijderen
router.delete('/:id', authenticateToken, (req, res) => {
  db.prepare('DELETE FROM reservations WHERE id = ?').run(req.params.id);
  res.json({ message: 'Reservering verwijderd' });
});

// Admin: resources beheren
router.post('/resources', authenticateToken, (req, res) => {
  const { name, type, description } = req.body;
  const result = db.prepare('INSERT INTO resources (name, type, description) VALUES (?, ?, ?)').run(name, type, description);
  res.status(201).json({ id: result.lastInsertRowid });
});

router.put('/resources/:id', authenticateToken, (req, res) => {
  const { name, type, description, available } = req.body;
  db.prepare('UPDATE resources SET name = ?, type = ?, description = ?, available = ? WHERE id = ?')
    .run(name, type, description, available ? 1 : 0, req.params.id);
  res.json({ message: 'Resource bijgewerkt' });
});

router.delete('/resources/:id', authenticateToken, (req, res) => {
  db.prepare('DELETE FROM resources WHERE id = ?').run(req.params.id);
  res.json({ message: 'Resource verwijderd' });
});

// Admin: alle resources (inclusief niet-beschikbare)
router.get('/resources/all', authenticateToken, (req, res) => {
  const resources = db.prepare('SELECT * FROM resources ORDER BY type, name').all();
  res.json(resources);
});

module.exports = router;
