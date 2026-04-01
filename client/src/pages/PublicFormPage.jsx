import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api';

export default function PublicFormPage() {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [values, setValues] = useState({});
  const [submittedBy, setSubmittedBy] = useState('');
  const [message, setMessage] = useState(null);

  useEffect(() => {
    api(`/forms/public/${id}`).then(f => {
      setForm(f);
      const initial = {};
      if (f.fields) f.fields.forEach(field => { initial[field.name] = field.type === 'checkbox' ? false : ''; });
      setValues(initial);
    });
  }, [id]);

  const handleChange = (fieldName, value) => {
    setValues(prev => ({ ...prev, [fieldName]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    const res = await api(`/forms/submit/${id}`, {
      method: 'POST',
      body: JSON.stringify({ data: values, submitted_by: submittedBy }),
    });
    if (res.error) {
      setMessage({ type: 'error', text: res.error });
    } else {
      setMessage({ type: 'success', text: 'Formulier succesvol ingediend!' });
      const initial = {};
      form.fields.forEach(field => { initial[field.name] = field.type === 'checkbox' ? false : ''; });
      setValues(initial);
      setSubmittedBy('');
    }
  };

  if (!form) return <div className="page"><p>Laden...</p></div>;
  if (form.error) return <div className="page"><p className="message error">{form.error}</p></div>;

  return (
    <div className="page">
      <h1>{form.title}</h1>
      {form.description && <p className="subtitle">{form.description}</p>}

      <form onSubmit={handleSubmit} className="form-card">
        <div className="form-group">
          <label>Uw naam</label>
          <input type="text" value={submittedBy} onChange={e => setSubmittedBy(e.target.value)} placeholder="Optioneel" />
        </div>

        {form.fields.map(field => (
          <div className="form-group" key={field.name}>
            <label>{field.label}{field.required ? ' *' : ''}</label>
            {renderField(field, values[field.name], v => handleChange(field.name, v))}
          </div>
        ))}

        {message && <div className={`message ${message.type}`}>{message.text}</div>}
        <button type="submit" className="btn btn-primary">Versturen</button>
      </form>
    </div>
  );
}

function renderField(field, value, onChange) {
  switch (field.type) {
    case 'text':
      return <input type="text" value={value} onChange={e => onChange(e.target.value)} required={field.required} placeholder={field.placeholder || ''} />;
    case 'number':
      return <input type="number" value={value} onChange={e => onChange(e.target.value)} required={field.required} />;
    case 'email':
      return <input type="email" value={value} onChange={e => onChange(e.target.value)} required={field.required} />;
    case 'date':
      return <input type="date" value={value} onChange={e => onChange(e.target.value)} required={field.required} />;
    case 'time':
      return <input type="time" value={value} onChange={e => onChange(e.target.value)} required={field.required} />;
    case 'textarea':
      return <textarea value={value} onChange={e => onChange(e.target.value)} required={field.required} rows={3} />;
    case 'dropdown':
      return (
        <select value={value} onChange={e => onChange(e.target.value)} required={field.required}>
          <option value="">-- Kies --</option>
          {(field.options || []).map(opt => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      );
    case 'checkbox':
      return (
        <label className="checkbox-label">
          <input type="checkbox" checked={value} onChange={e => onChange(e.target.checked)} />
          {field.checkboxLabel || 'Ja'}
        </label>
      );
    default:
      return <input type="text" value={value} onChange={e => onChange(e.target.value)} />;
  }
}
