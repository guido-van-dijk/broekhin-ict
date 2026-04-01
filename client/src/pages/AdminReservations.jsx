import { useState, useEffect } from 'react';
import { api } from '../api';

export default function AdminReservations() {
  const [reservations, setReservations] = useState([]);
  const [resources, setResources] = useState([]);
  const [filters, setFilters] = useState({ start_date: '', end_date: '', resource_id: '', status: '' });

  const load = () => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    api(`/reservations?${params}`).then(setReservations);
  };

  useEffect(() => {
    api('/reservations/resources/all').then(setResources);
    load();
  }, []);

  const updateStatus = async (id, status) => {
    await api(`/reservations/${id}`, { method: 'PUT', body: JSON.stringify({ status }) });
    load();
  };

  const deleteReservation = async (id) => {
    if (confirm('Weet je zeker dat je deze reservering wilt verwijderen?')) {
      await api(`/reservations/${id}`, { method: 'DELETE' });
      load();
    }
  };

  return (
    <div className="page">
      <h1>Reserveringen Beheren</h1>

      <div className="filter-bar">
        <div className="form-group">
          <label>Van</label>
          <input type="date" value={filters.start_date} onChange={e => setFilters({ ...filters, start_date: e.target.value })} />
        </div>
        <div className="form-group">
          <label>Tot</label>
          <input type="date" value={filters.end_date} onChange={e => setFilters({ ...filters, end_date: e.target.value })} />
        </div>
        <div className="form-group">
          <label>Resource</label>
          <select value={filters.resource_id} onChange={e => setFilters({ ...filters, resource_id: e.target.value })}>
            <option value="">Alle</option>
            {resources.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Status</label>
          <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
            <option value="">Alle</option>
            <option value="confirmed">Bevestigd</option>
            <option value="cancelled">Geannuleerd</option>
          </select>
        </div>
        <button className="btn btn-primary" onClick={load}>Filteren</button>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Resource</th>
            <th>Naam</th>
            <th>Datum</th>
            <th>Tijd</th>
            <th>Status</th>
            <th>Opmerkingen</th>
            <th>Acties</th>
          </tr>
        </thead>
        <tbody>
          {reservations.length === 0 ? (
            <tr><td colSpan={7} className="empty-state">Geen reserveringen gevonden</td></tr>
          ) : reservations.map(r => (
            <tr key={r.id}>
              <td>{r.resource_name}</td>
              <td>{r.reserver_name}</td>
              <td>{r.date}</td>
              <td>{r.start_time} - {r.end_time}</td>
              <td><span className={`badge ${r.status === 'confirmed' ? 'badge-green' : 'badge-red'}`}>{r.status === 'confirmed' ? 'Bevestigd' : 'Geannuleerd'}</span></td>
              <td>{r.notes || '-'}</td>
              <td>
                <div className="btn-group">
                  {r.status === 'confirmed' ? (
                    <button className="btn btn-small btn-danger" onClick={() => updateStatus(r.id, 'cancelled')}>Annuleren</button>
                  ) : (
                    <button className="btn btn-small" onClick={() => updateStatus(r.id, 'confirmed')}>Herbevestigen</button>
                  )}
                  <button className="btn btn-small btn-danger" onClick={() => deleteReservation(r.id)}>Verwijderen</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
