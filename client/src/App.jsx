import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { createContext, useContext, useState, useEffect } from 'react';
import { api } from './api';
import ReservationPage from './pages/ReservationPage';
import PublicFormPage from './pages/PublicFormPage';
import PublicFormList from './pages/PublicFormList';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminResources from './pages/AdminResources';
import AdminReservations from './pages/AdminReservations';
import FormBuilder from './pages/FormBuilder';
import FormSubmissions from './pages/FormSubmissions';
import Reports from './pages/Reports';
import AdminSettings from './pages/AdminSettings';
import Onboarding from './pages/Onboarding';
import './App.css';

export const AppContext = createContext({ appName: 'Broekhin ICT', setAppName: () => {} });
export const useAppName = () => useContext(AppContext);

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/admin/login" />;
  return children;
}

function AdminLayout({ children }) {
  const { appName } = useAppName();
  const logout = () => {
    localStorage.removeItem('token');
    window.location.href = '/admin/login';
  };

  return (
    <div className="admin-layout">
      <nav className="admin-nav">
        <div className="nav-brand">{appName} Admin</div>
        <div className="nav-links">
          <Link to="/admin">Dashboard</Link>
          <Link to="/admin/resources">Resources</Link>
          <Link to="/admin/reservations">Reserveringen</Link>
          <Link to="/admin/forms">Formulieren</Link>
          <Link to="/admin/reports">Rapportages</Link>
          <Link to="/admin/settings">Instellingen</Link>
          <Link to="/admin/handleiding">Handleiding</Link>
          <button onClick={logout} className="btn-link">Uitloggen</button>
        </div>
      </nav>
      <main className="admin-content">{children}</main>
    </div>
  );
}

function PublicLayout({ children }) {
  const { appName } = useAppName();
  return (
    <div className="public-layout">
      <header className="public-header">
        <div className="header-brand">{appName}</div>
        <nav className="header-nav">
          <Link to="/">Reserveren</Link>
          <Link to="/formulieren">Formulieren</Link>
        </nav>
      </header>
      <main className="public-content">{children}</main>
    </div>
  );
}

export default function App() {
  const [appName, setAppName] = useState('Broekhin ICT');

  useEffect(() => {
    api('/settings').then(s => { if (s.appName) setAppName(s.appName); });
  }, []);

  return (
    <AppContext.Provider value={{ appName, setAppName }}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PublicLayout><ReservationPage /></PublicLayout>} />
          <Route path="/formulieren" element={<PublicLayout><PublicFormList /></PublicLayout>} />
          <Route path="/formulieren/:id" element={<PublicLayout><PublicFormPage /></PublicLayout>} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin" element={<ProtectedRoute><AdminLayout><AdminDashboard /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/resources" element={<ProtectedRoute><AdminLayout><AdminResources /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/reservations" element={<ProtectedRoute><AdminLayout><AdminReservations /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/forms" element={<ProtectedRoute><AdminLayout><FormBuilder /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/forms/:id/submissions" element={<ProtectedRoute><AdminLayout><FormSubmissions /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/reports" element={<ProtectedRoute><AdminLayout><Reports /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/settings" element={<ProtectedRoute><AdminLayout><AdminSettings /></AdminLayout></ProtectedRoute>} />
          <Route path="/admin/handleiding" element={<ProtectedRoute><AdminLayout><Onboarding /></AdminLayout></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AppContext.Provider>
  );
}
