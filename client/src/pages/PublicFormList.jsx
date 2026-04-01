import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

export default function PublicFormList() {
  const [forms, setForms] = useState([]);

  useEffect(() => {
    api('/forms/public').then(setForms);
  }, []);

  return (
    <div className="page">
      <h1>Formulieren</h1>
      <p className="subtitle">Selecteer een formulier om in te vullen.</p>

      {forms.length === 0 ? (
        <p className="empty-state">Er zijn momenteel geen actieve formulieren.</p>
      ) : (
        <div className="card-grid">
          {forms.map(f => (
            <Link to={`/formulieren/${f.id}`} key={f.id} className="form-card clickable">
              <h3>{f.title}</h3>
              {f.description && <p>{f.description}</p>}
              <span className="btn btn-secondary">Invullen</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
