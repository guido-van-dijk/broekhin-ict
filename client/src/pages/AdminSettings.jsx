import { useState } from 'react';
import { api } from '../api';

export default function AdminSettings() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);

    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'Nieuwe wachtwoorden komen niet overeen' });
      return;
    }

    if (newPassword.length < 6) {
      setMessage({ type: 'error', text: 'Nieuw wachtwoord moet minimaal 6 tekens zijn' });
      return;
    }

    const res = await api('/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });

    if (res.error) {
      setMessage({ type: 'error', text: res.error });
    } else {
      setMessage({ type: 'success', text: 'Wachtwoord succesvol gewijzigd!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="page">
      <h1>Instellingen</h1>

      <form onSubmit={handleSubmit} className="form-card" style={{ maxWidth: 500 }}>
        <h3>Wachtwoord Wijzigen</h3>
        <div className="form-group">
          <label>Huidig wachtwoord</label>
          <input type="password" value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Nieuw wachtwoord</label>
          <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required />
        </div>
        <div className="form-group">
          <label>Bevestig nieuw wachtwoord</label>
          <input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required />
        </div>
        {message && <div className={`message ${message.type}`}>{message.text}</div>}
        <button type="submit" className="btn btn-primary">Wachtwoord Wijzigen</button>
      </form>
    </div>
  );
}
