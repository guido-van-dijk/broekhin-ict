const express = require('express');
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');
const XLSX = require('xlsx');

const router = express.Router();

router.use(authenticateToken);

// Rapportage: reserveringen
router.get('/reservations', (req, res) => {
  const { start_date, end_date, resource_id, resource_type } = req.query;
  let query = `
    SELECT r.id, res.name as resource_name, res.type as resource_type,
           r.reserver_name, r.reserver_email, r.date, r.start_time, r.end_time,
           r.status, r.notes, r.created_at
    FROM reservations r
    JOIN resources res ON r.resource_id = res.id
    WHERE 1=1
  `;
  const params = [];

  if (start_date) { query += ' AND r.date >= ?'; params.push(start_date); }
  if (end_date) { query += ' AND r.date <= ?'; params.push(end_date); }
  if (resource_id) { query += ' AND r.resource_id = ?'; params.push(resource_id); }
  if (resource_type) { query += ' AND res.type = ?'; params.push(resource_type); }

  query += ' ORDER BY r.date, r.start_time';
  const data = db.prepare(query).all(...params);

  res.json({
    data,
    summary: {
      total: data.length,
      confirmed: data.filter(r => r.status === 'confirmed').length,
      cancelled: data.filter(r => r.status === 'cancelled').length,
    }
  });
});

// Rapportage: formulier inzendingen
router.get('/submissions', (req, res) => {
  const { form_id, start_date, end_date } = req.query;
  let query = `
    SELECT s.id, f.title as form_title, s.data, s.submitted_by, s.created_at
    FROM form_submissions s
    JOIN form_definitions f ON s.form_id = f.id
    WHERE 1=1
  `;
  const params = [];

  if (form_id) { query += ' AND s.form_id = ?'; params.push(form_id); }
  if (start_date) { query += ' AND s.created_at >= ?'; params.push(start_date); }
  if (end_date) { query += ' AND s.created_at <= ?'; params.push(end_date + ' 23:59:59'); }

  query += ' ORDER BY s.created_at DESC';
  const data = db.prepare(query).all(...params);
  data.forEach(s => s.data = JSON.parse(s.data));

  res.json({ data, summary: { total: data.length } });
});

// Export: reserveringen
router.get('/export/reservations', (req, res) => {
  const { format, start_date, end_date, resource_id, resource_type } = req.query;

  let query = `
    SELECT res.name as 'Resource', res.type as 'Type', r.reserver_name as 'Naam',
           r.reserver_email as 'Email', r.date as 'Datum', r.start_time as 'Starttijd',
           r.end_time as 'Eindtijd', r.status as 'Status', r.notes as 'Opmerkingen'
    FROM reservations r
    JOIN resources res ON r.resource_id = res.id
    WHERE 1=1
  `;
  const params = [];
  if (start_date) { query += ' AND r.date >= ?'; params.push(start_date); }
  if (end_date) { query += ' AND r.date <= ?'; params.push(end_date); }
  if (resource_id) { query += ' AND r.resource_id = ?'; params.push(resource_id); }
  if (resource_type) { query += ' AND res.type = ?'; params.push(resource_type); }
  query += ' ORDER BY r.date, r.start_time';

  const data = db.prepare(query).all(...params);
  sendExport(res, data, 'reserveringen', format);
});

// Export: formulier inzendingen
router.get('/export/submissions', (req, res) => {
  const { format, form_id, start_date, end_date } = req.query;

  const form = form_id ? db.prepare('SELECT * FROM form_definitions WHERE id = ?').get(form_id) : null;

  let query = `
    SELECT s.id, f.title as form_title, s.data, s.submitted_by, s.created_at
    FROM form_submissions s
    JOIN form_definitions f ON s.form_id = f.id
    WHERE 1=1
  `;
  const params = [];
  if (form_id) { query += ' AND s.form_id = ?'; params.push(form_id); }
  if (start_date) { query += ' AND s.created_at >= ?'; params.push(start_date); }
  if (end_date) { query += ' AND s.created_at <= ?'; params.push(end_date + ' 23:59:59'); }
  query += ' ORDER BY s.created_at DESC';

  const rows = db.prepare(query).all(...params);

  // Flatten JSON data into columns
  const data = rows.map(row => {
    const parsed = JSON.parse(row.data);
    const flat = { 'Formulier': row.form_title, 'Ingediend door': row.submitted_by || '', 'Datum': row.created_at };
    Object.entries(parsed).forEach(([key, value]) => {
      flat[key] = Array.isArray(value) ? value.join(', ') : value;
    });
    return flat;
  });

  sendExport(res, data, form ? form.title : 'inzendingen', format);
});

function sendExport(res, data, filename, format) {
  if (data.length === 0) {
    return res.status(404).json({ error: 'Geen data om te exporteren' });
  }

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, 'Data');

  if (format === 'csv') {
    const csv = XLSX.utils.sheet_to_csv(ws);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
    res.send('\uFEFF' + csv); // BOM for Excel compatibility
  } else {
    const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}.xlsx"`);
    res.send(buf);
  }
}

// Dashboard statistieken
router.get('/stats', (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  const stats = {
    totalResources: db.prepare('SELECT COUNT(*) as c FROM resources WHERE available = 1').get().c,
    todayReservations: db.prepare("SELECT COUNT(*) as c FROM reservations WHERE date = ? AND status = 'confirmed'").get(today).c,
    totalReservations: db.prepare('SELECT COUNT(*) as c FROM reservations').get().c,
    activeForms: db.prepare('SELECT COUNT(*) as c FROM form_definitions WHERE active = 1').get().c,
    totalSubmissions: db.prepare('SELECT COUNT(*) as c FROM form_submissions').get().c,
  };
  res.json(stats);
});

module.exports = router;
