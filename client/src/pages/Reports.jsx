import { useState, useEffect } from 'react';
import { api, downloadExport } from '../api';

export default function Reports() {
  const [tab, setTab] = useState('reservations');
  const [resources, setResources] = useState([]);
  const [forms, setForms] = useState([]);
  const [data, setData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState({ start_date: '', end_date: '', resource_id: '', resource_type: '', form_id: '' });

  useEffect(() => {
    api('/reservations/resources/all').then(setResources);
    api('/forms').then(setForms);
  }, []);

  const loadReport = async () => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });

    const endpoint = tab === 'reservations' ? '/reports/reservations' : '/reports/submissions';
    const result = await api(`${endpoint}?${params}`);
    setData(result.data || []);
    setSummary(result.summary || null);
  };

  const handleExport = (format) => {
    const params = new URLSearchParams({ format });
    Object.entries(filters).forEach(([k, v]) => { if (v) params.set(k, v); });
    const endpoint = tab === 'reservations' ? '/reports/export/reservations' : '/reports/export/submissions';
    downloadExport(`${endpoint}?${params}`);
  };

  const resourceTypes = [...new Set(resources.map(r => r.type))];

  return (
    <div className="page">
      <h1>Rapportages</h1>

      <div className="tab-bar">
        <button className={`tab ${tab === 'reservations' ? 'active' : ''}`} onClick={() => { setTab('reservations'); setData([]); }}>Reserveringen</button>
        <button className={`tab ${tab === 'submissions' ? 'active' : ''}`} onClick={() => { setTab('submissions'); setData([]); }}>Formulier Inzendingen</button>
      </div>

      <div className="filter-bar">
        <div className="form-group">
          <label>Van</label>
          <input type="date" value={filters.start_date} onChange={e => setFilters({ ...filters, start_date: e.target.value })} />
        </div>
        <div className="form-group">
          <label>Tot</label>
          <input type="date" value={filters.end_date} onChange={e => setFilters({ ...filters, end_date: e.target.value })} />
        </div>

        {tab === 'reservations' ? (
          <>
            <div className="form-group">
              <label>Resource</label>
              <select value={filters.resource_id} onChange={e => setFilters({ ...filters, resource_id: e.target.value })}>
                <option value="">Alle</option>
                {resources.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Type</label>
              <select value={filters.resource_type} onChange={e => setFilters({ ...filters, resource_type: e.target.value })}>
                <option value="">Alle</option>
                {resourceTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
          </>
        ) : (
          <div className="form-group">
            <label>Formulier</label>
            <select value={filters.form_id} onChange={e => setFilters({ ...filters, form_id: e.target.value })}>
              <option value="">Alle</option>
              {forms.map(f => <option key={f.id} value={f.id}>{f.title}</option>)}
            </select>
          </div>
        )}

        <button className="btn btn-primary" onClick={loadReport}>Genereren</button>
      </div>

      {summary && (
        <div className="summary-bar">
          <span>Totaal: <strong>{summary.total}</strong></span>
          {summary.confirmed !== undefined && <span>Bevestigd: <strong>{summary.confirmed}</strong></span>}
          {summary.cancelled !== undefined && <span>Geannuleerd: <strong>{summary.cancelled}</strong></span>}
        </div>
      )}

      {data.length > 0 && (
        <>
          <div className="export-bar">
            <button className="btn btn-secondary" onClick={() => handleExport('csv')}>Exporteer CSV</button>
            <button className="btn btn-secondary" onClick={() => handleExport('xlsx')}>Exporteer Excel</button>
          </div>

          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  {tab === 'reservations' ? (
                    <>
                      <th>Resource</th><th>Type</th><th>Naam</th><th>Datum</th><th>Tijd</th><th>Status</th><th>Opmerkingen</th>
                    </>
                  ) : (
                    <>
                      <th>Formulier</th><th>Ingediend door</th><th>Datum</th><th>Data</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {tab === 'reservations' ? data.map(r => (
                  <tr key={r.id}>
                    <td>{r.resource_name}</td>
                    <td>{r.resource_type}</td>
                    <td>{r.reserver_name}</td>
                    <td>{r.date}</td>
                    <td>{r.start_time} - {r.end_time}</td>
                    <td><span className={`badge ${r.status === 'confirmed' ? 'badge-green' : 'badge-red'}`}>{r.status}</span></td>
                    <td>{r.notes || '-'}</td>
                  </tr>
                )) : data.map(r => (
                  <tr key={r.id}>
                    <td>{r.form_title}</td>
                    <td>{r.submitted_by || '-'}</td>
                    <td>{new Date(r.created_at).toLocaleString('nl-NL')}</td>
                    <td>
                      {Object.entries(r.data).map(([k, v]) => (
                        <div key={k}><strong>{k}:</strong> {typeof v === 'boolean' ? (v ? 'Ja' : 'Nee') : String(v)}</div>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {data.length === 0 && summary && <p className="empty-state">Geen resultaten gevonden voor de gekozen filters.</p>}
    </div>
  );
}
