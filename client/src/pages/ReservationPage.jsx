import { useState, useEffect } from 'react';
import { api } from '../api';

export default function ReservationPage() {
  const [resources, setResources] = useState([]);
  const [selectedResource, setSelectedResource] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [availability, setAvailability] = useState([]);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    api('/reservations/resources').then(setResources);
  }, []);

  useEffect(() => {
    if (selectedResource && date) {
      api(`/reservations/availability?resource_id=${selectedResource}&date=${date}`).then(setAvailability);
    }
  }, [selectedResource, date]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    const res = await api('/reservations', {
      method: 'POST',
      body: JSON.stringify({
        resource_id: selectedResource,
        reserver_name: name,
        reserver_email: email,
        date,
        start_time: startTime,
        end_time: endTime,
        notes,
      }),
    });
    if (res.error) {
      setMessage({ type: 'error', text: res.error });
    } else {
      setMessage({ type: 'success', text: 'Reservering succesvol aangemaakt!' });
      setStartTime('');
      setEndTime('');
      setNotes('');
      // Refresh availability
      api(`/reservations/availability?resource_id=${selectedResource}&date=${date}`).then(setAvailability);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  // Group resources by type
  const grouped = resources.reduce((acc, r) => {
    if (!acc[r.type]) acc[r.type] = [];
    acc[r.type].push(r);
    return acc;
  }, {});

  return (
    <div className="page">
      <h1>ICT Middelen Reserveren</h1>
      <p className="subtitle">Selecteer een middel, kies een datum en tijdslot om te reserveren.</p>

      <form onSubmit={handleSubmit} className="form-card">
        <div className="form-group">
          <label>Middel *</label>
          <select value={selectedResource} onChange={e => setSelectedResource(e.target.value)} required>
            <option value="">-- Kies een middel --</option>
            {Object.entries(grouped).map(([type, items]) => (
              <optgroup key={type} label={type}>
                {items.map(r => (
                  <option key={r.id} value={r.id}>{r.name}{r.description ? ` - ${r.description}` : ''}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Datum *</label>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} min={today} required />
          </div>
          <div className="form-group">
            <label>Starttijd *</label>
            <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Eindtijd *</label>
            <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} required />
          </div>
        </div>

        {availability.length > 0 && (
          <div className="info-box">
            <strong>Reeds gereserveerd op {date}:</strong>
            <ul>
              {availability.map(a => (
                <li key={a.id}>{a.start_time} - {a.end_time}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="form-row">
          <div className="form-group">
            <label>Uw naam *</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Bijv. J. de Vries" required />
          </div>
          <div className="form-group">
            <label>E-mail</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="optioneel" />
          </div>
        </div>

        <div className="form-group">
          <label>Opmerkingen</label>
          <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} placeholder="Eventuele opmerkingen..." />
        </div>

        {message && <div className={`message ${message.type}`}>{message.text}</div>}

        <button type="submit" className="btn btn-primary">Reserveren</button>
      </form>
    </div>
  );
}
