import { useState, useEffect } from 'react';
import { api } from '../api';

export default function AdminResources() {
  const [resources, setResources] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', type: '', description: '', available: true });

  const load = () => api('/reservations/resources/all').then(setResources);
  useEffect(() => { load(); }, []);

  const resetForm = () => {
    setForm({ name: '', type: '', description: '', available: true });
    setEditing(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editing) {
      await api(`/reservations/resources/${editing}`, { method: 'PUT', body: JSON.stringify(form) });
    } else {
      await api('/reservations/resources', { method: 'POST', body: JSON.stringify(form) });
    }
    resetForm();
    load();
  };

  const handleEdit = (r) => {
    setEditing(r.id);
    setForm({ name: r.name, type: r.type, description: r.description || '', available: !!r.available });
  };

  const handleDelete = async (id) => {
    if (confirm('Weet je zeker dat je deze resource wilt verwijderen?')) {
      await api(`/reservations/resources/${id}`, { method: 'DELETE' });
      load();
    }
  };

  const resourceTypes = ['Laptopkar', 'Beamer', 'Computerruimte', 'Tablet', 'Overig'];

  return (
    <div className="page">
      <h1>ICT Resources Beheren</h1>

      <form onSubmit={handleSubmit} className="form-card">
        <h3>{editing ? 'Resource Bewerken' : 'Nieuwe Resource'}</h3>
        <div className="form-row">
          <div className="form-group">
            <label>Naam *</label>
            <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="Bijv. Laptopkar 1" />
          </div>
          <div className="form-group">
            <label>Type *</label>
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} required>
              <option value="">-- Kies type --</option>
              {resourceTypes.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label>Beschrijving</label>
          <input type="text" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Optionele beschrijving" />
        </div>
        {editing && (
          <div className="form-group">
            <label className="checkbox-label">
              <input type="checkbox" checked={form.available} onChange={e => setForm({ ...form, available: e.target.checked })} />
              Beschikbaar voor reservering
            </label>
          </div>
        )}
        <div className="btn-group">
          <button type="submit" className="btn btn-primary">{editing ? 'Opslaan' : 'Toevoegen'}</button>
          {editing && <button type="button" className="btn btn-secondary" onClick={resetForm}>Annuleren</button>}
        </div>
      </form>

      <table className="data-table">
        <thead>
          <tr>
            <th>Naam</th>
            <th>Type</th>
            <th>Beschrijving</th>
            <th>Status</th>
            <th>Acties</th>
          </tr>
        </thead>
        <tbody>
          {resources.map(r => (
            <tr key={r.id}>
              <td>{r.name}</td>
              <td>{r.type}</td>
              <td>{r.description || '-'}</td>
              <td><span className={`badge ${r.available ? 'badge-green' : 'badge-red'}`}>{r.available ? 'Beschikbaar' : 'Niet beschikbaar'}</span></td>
              <td>
                <div className="btn-group">
                  <button className="btn btn-small" onClick={() => handleEdit(r)}>Bewerken</button>
                  <button className="btn btn-small btn-danger" onClick={() => handleDelete(r.id)}>Verwijderen</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
