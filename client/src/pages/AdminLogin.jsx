import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const res = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (res.error) {
      setError(res.error);
    } else {
      localStorage.setItem('token', res.token);
      navigate('/admin');
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Broekhin ICT</h1>
        <p>Admin Login</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Gebruikersnaam</label>
            <input type="text" value={username} onChange={e => setUsername(e.target.value)} autoFocus required />
          </div>
          <div className="form-group">
            <label>Wachtwoord</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          {error && <div className="message error">{error}</div>}
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Inloggen</button>
        </form>
      </div>
    </div>
  );
}
