import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api('/reports/stats').then(setStats);
  }, []);

  if (!stats) return <p>Laden...</p>;

  return (
    <div className="page">
      <h1>Dashboard</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{stats.totalResources}</div>
          <div className="stat-label">Beschikbare Resources</div>
          <Link to="/admin/resources" className="stat-link">Beheren</Link>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.todayReservations}</div>
          <div className="stat-label">Reserveringen Vandaag</div>
          <Link to="/admin/reservations" className="stat-link">Bekijken</Link>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.totalReservations}</div>
          <div className="stat-label">Totaal Reserveringen</div>
          <Link to="/admin/reports" className="stat-link">Rapportage</Link>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.activeForms}</div>
          <div className="stat-label">Actieve Formulieren</div>
          <Link to="/admin/forms" className="stat-link">Beheren</Link>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.totalSubmissions}</div>
          <div className="stat-label">Formulier Inzendingen</div>
          <Link to="/admin/reports" className="stat-link">Rapportage</Link>
        </div>
      </div>
    </div>
  );
}
