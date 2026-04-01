const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Publiek: actieve formulieren ophalen
router.get('/public', (req, res) => {
  const forms = db.prepare('SELECT id, title, description FROM form_definitions WHERE active = 1 ORDER BY title').all();
  res.json(forms);
});

// Publiek: formulier definitie ophalen
router.get('/public/:id', (req, res) => {
  const form = db.prepare('SELECT * FROM form_definitions WHERE id = ? AND active = 1').get(req.params.id);
  if (!form) return res.status(404).json({ error: 'Formulier niet gevonden' });
  form.fields = JSON.parse(form.fields);
  res.json(form);
});

// Publiek: formulier inzending
router.post('/submit/:id', (req, res) => {
  const form = db.prepare('SELECT id FROM form_definitions WHERE id = ? AND active = 1').get(req.params.id);
  if (!form) return res.status(404).json({ error: 'Formulier niet gevonden' });

  const { data, submitted_by } = req.body;
  const result = db.prepare('INSERT INTO form_submissions (form_id, data, submitted_by) VALUES (?, ?, ?)')
    .run(req.params.id, JSON.stringify(data), submitted_by);

  res.status(201).json({ id: result.lastInsertRowid, message: 'Formulier ingediend' });
});

// Admin: alle formulieren
router.get('/', authenticateToken, (req, res) => {
  const forms = db.prepare('SELECT * FROM form_definitions ORDER BY created_at DESC').all();
  forms.forEach(f => f.fields = JSON.parse(f.fields));
  res.json(forms);
});

// Admin: formulier ophalen
router.get('/:id', authenticateToken, (req, res) => {
  const form = db.prepare('SELECT * FROM form_definitions WHERE id = ?').get(req.params.id);
  if (!form) return res.status(404).json({ error: 'Formulier niet gevonden' });
  form.fields = JSON.parse(form.fields);
  res.json(form);
});

// Admin: formulier aanmaken
router.post('/', authenticateToken, (req, res) => {
  const { title, description, fields } = req.body;
  const result = db.prepare('INSERT INTO form_definitions (title, description, fields) VALUES (?, ?, ?)')
    .run(title, description, JSON.stringify(fields));
  res.status(201).json({ id: result.lastInsertRowid });
});

// Admin: formulier bijwerken
router.put('/:id', authenticateToken, (req, res) => {
  const { title, description, fields, active } = req.body;
  db.prepare('UPDATE form_definitions SET title = ?, description = ?, fields = ?, active = ? WHERE id = ?')
    .run(title, description, JSON.stringify(fields), active ? 1 : 0, req.params.id);
  res.json({ message: 'Formulier bijgewerkt' });
});

// Admin: formulier verwijderen
router.delete('/:id', authenticateToken, (req, res) => {
  db.prepare('DELETE FROM form_submissions WHERE form_id = ?').run(req.params.id);
  db.prepare('DELETE FROM form_definitions WHERE id = ?').run(req.params.id);
  res.json({ message: 'Formulier verwijderd' });
});

// Admin: inzendingen ophalen
router.get('/:id/submissions', authenticateToken, (req, res) => {
  const submissions = db.prepare(
    'SELECT * FROM form_submissions WHERE form_id = ? ORDER BY created_at DESC'
  ).all(req.params.id);
  submissions.forEach(s => s.data = JSON.parse(s.data));
  res.json(submissions);
});

module.exports = router;
