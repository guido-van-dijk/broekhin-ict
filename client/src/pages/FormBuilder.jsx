import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const FIELD_TYPES = [
  { value: 'text', label: 'Tekstveld' },
  { value: 'textarea', label: 'Tekstvak (groot)' },
  { value: 'number', label: 'Nummer' },
  { value: 'email', label: 'E-mail' },
  { value: 'date', label: 'Datum' },
  { value: 'time', label: 'Tijd' },
  { value: 'dropdown', label: 'Dropdown' },
  { value: 'checkbox', label: 'Checkbox' },
];

export default function FormBuilder() {
  const [forms, setForms] = useState([]);
  const [editing, setEditing] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [fields, setFields] = useState([]);
  const [active, setActive] = useState(true);

  const load = () => api('/forms').then(setForms);
  useEffect(() => { load(); }, []);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setFields([]);
    setActive(true);
    setEditing(null);
  };

  const addField = () => {
    setFields([...fields, { name: '', label: '', type: 'text', required: false, options: [], placeholder: '', checkboxLabel: '' }]);
  };

  const updateField = (index, key, value) => {
    const updated = [...fields];
    updated[index] = { ...updated[index], [key]: value };
    // Auto-generate name from label
    if (key === 'label') {
      updated[index].name = value.toLowerCase().replace(/[^a-z0-9]/g, '_').replace(/_+/g, '_');
    }
    setFields(updated);
  };

  const removeField = (index) => {
    setFields(fields.filter((_, i) => i !== index));
  };

  const moveField = (index, dir) => {
    const newIndex = index + dir;
    if (newIndex < 0 || newIndex >= fields.length) return;
    const updated = [...fields];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];
    setFields(updated);
  };

  const handleEdit = (form) => {
    setEditing(form.id);
    setTitle(form.title);
    setDescription(form.description || '');
    setFields(form.fields);
    setActive(!!form.active);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = { title, description, fields, active };
    if (editing) {
      await api(`/forms/${editing}`, { method: 'PUT', body: JSON.stringify(data) });
    } else {
      await api('/forms', { method: 'POST', body: JSON.stringify(data) });
    }
    resetForm();
    load();
  };

  const handleDelete = async (id) => {
    if (confirm('Weet je zeker? Alle inzendingen worden ook verwijderd.')) {
      await api(`/forms/${id}`, { method: 'DELETE' });
      load();
    }
  };

  return (
    <div className="page">
      <h1>Formulieren Beheren</h1>

      <form onSubmit={handleSubmit} className="form-card">
        <h3>{editing ? 'Formulier Bewerken' : 'Nieuw Formulier'}</h3>

        <div className="form-row">
          <div className="form-group">
            <label>Titel *</label>
            <input type="text" value={title} onChange={e => setTitle(e.target.value)} required placeholder="Bijv. Aanvraag software" />
          </div>
          <div className="form-group">
            <label>Beschrijving</label>
            <input type="text" value={description} onChange={e => setDescription(e.target.value)} placeholder="Korte beschrijving" />
          </div>
        </div>

        {editing && (
          <div className="form-group">
            <label className="checkbox-label">
              <input type="checkbox" checked={active} onChange={e => setActive(e.target.checked)} />
              Actief (zichtbaar voor eindgebruikers)
            </label>
          </div>
        )}

        <h4>Velden</h4>
        {fields.map((field, i) => (
          <div key={i} className="field-builder">
            <div className="field-builder-header">
              <span>Veld {i + 1}</span>
              <div className="btn-group">
                <button type="button" className="btn btn-small" onClick={() => moveField(i, -1)} disabled={i === 0}>Omhoog</button>
                <button type="button" className="btn btn-small" onClick={() => moveField(i, 1)} disabled={i === fields.length - 1}>Omlaag</button>
                <button type="button" className="btn btn-small btn-danger" onClick={() => removeField(i)}>Verwijderen</button>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Label *</label>
                <input type="text" value={field.label} onChange={e => updateField(i, 'label', e.target.value)} required placeholder="Bijv. Naam docent" />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select value={field.type} onChange={e => updateField(i, 'type', e.target.value)}>
                  {FIELD_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
            </div>
            {field.type === 'dropdown' && (
              <div className="form-group">
                <label>Opties (komma-gescheiden)</label>
                <input type="text" value={(field.options || []).join(', ')} onChange={e => updateField(i, 'options', e.target.value.split(',').map(s => s.trim()).filter(Boolean))} placeholder="Optie 1, Optie 2, Optie 3" />
              </div>
            )}
            {field.type === 'checkbox' && (
              <div className="form-group">
                <label>Checkbox label</label>
                <input type="text" value={field.checkboxLabel || ''} onChange={e => updateField(i, 'checkboxLabel', e.target.value)} placeholder="Bijv. Ja, ik ga akkoord" />
              </div>
            )}
            <div className="form-group">
              <label className="checkbox-label">
                <input type="checkbox" checked={field.required} onChange={e => updateField(i, 'required', e.target.checked)} />
                Verplicht veld
              </label>
            </div>
          </div>
        ))}

        <button type="button" className="btn btn-secondary" onClick={addField}>+ Veld Toevoegen</button>

        <div className="btn-group" style={{ marginTop: '1rem' }}>
          <button type="submit" className="btn btn-primary">{editing ? 'Opslaan' : 'Aanmaken'}</button>
          {editing && <button type="button" className="btn btn-secondary" onClick={resetForm}>Annuleren</button>}
        </div>
      </form>

      <h3>Bestaande Formulieren</h3>
      <table className="data-table">
        <thead>
          <tr>
            <th>Titel</th>
            <th>Velden</th>
            <th>Status</th>
            <th>Inzendingen</th>
            <th>Acties</th>
          </tr>
        </thead>
        <tbody>
          {forms.map(f => (
            <tr key={f.id}>
              <td>{f.title}</td>
              <td>{f.fields.length} velden</td>
              <td><span className={`badge ${f.active ? 'badge-green' : 'badge-red'}`}>{f.active ? 'Actief' : 'Inactief'}</span></td>
              <td><Link to={`/admin/forms/${f.id}/submissions`}>Bekijken</Link></td>
              <td>
                <div className="btn-group">
                  <button className="btn btn-small" onClick={() => handleEdit(f)}>Bewerken</button>
                  <button className="btn btn-small btn-danger" onClick={() => handleDelete(f.id)}>Verwijderen</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
