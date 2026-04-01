import { useState } from 'react';
import { api } from '../api';
import { useAppName } from '../App';

export default function AdminSettings() {
  const { appName, setAppName } = useAppName();
  const [nameInput, setNameInput] = useState(appName);
  const [nameMessage, setNameMessage] = useState(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwMessage, setPwMessage] = useState(null);

  const handleNameSubmit = async (e) => {
    e.preventDefault();
    setNameMessage(null);
    const res = await api('/settings', {
      method: 'PUT',
      body: JSON.stringify({ appName: nameInput }),
    });
    if (res.appName) {
      setAppName(res.appName);
      setNameMessage({ type: 'success', text: 'App-naam bijgewerkt!' });
    } else {
      setNameMessage({ type: 'error', text: res.error || 'Fout bij opslaan' });
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPwMessage(null);

    if (newPassword !== confirmPassword) {
      setPwMessage({ type: 'error', text: 'Nieuwe wachtwoorden komen niet overeen' });
      return;
    }

    if (newPassword.length < 6) {
      setPwMessage({ type: 'error', text: 'Nieuw wachtwoord moet minimaal 6 tekens zijn' });
      return;
    }

    const res = await api('/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    });

    if (res.error) {
      setPwMessage({ type: 'error', text: res.error });
    } else {
      setPwMessage({ type: 'success', text: 'Wachtwoord succesvol gewijzigd!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="page">
      <h1>Instellingen</h1>

      <form onSubmit={handleNameSubmit} className="form-card" style={{ maxWidth: 500 }}>
        <h3>App-naam</h3>
        <div className="form-group">
          <label>Naam van de applicatie</label>
          <input type="text" value={nameInput} onChange={e => setNameInput(e.target.value)} required placeholder="Bijv. Mijn School ICT" />
        </div>
        {nameMessage && <div className={`message ${nameMessage.type}`}>{nameMessage.text}</div>}
        <button type="submit" className="btn btn-primary">Opslaan</button>
      </form>

      <form onSubmit={handlePasswordSubmit} className="form-card" style={{ maxWidth: 500 }}>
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
        {pwMessage && <div className={`message ${pwMessage.type}`}>{pwMessage.text}</div>}
        <button type="submit" className="btn btn-primary">Wachtwoord Wijzigen</button>
      </form>
    </div>
  );
}
