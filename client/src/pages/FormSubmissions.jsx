import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { api } from '../api';

export default function FormSubmissions() {
  const { id } = useParams();
  const [form, setForm] = useState(null);
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    api(`/forms/${id}`).then(setForm);
    api(`/forms/${id}/submissions`).then(setSubmissions);
  }, [id]);

  if (!form) return <p>Laden...</p>;

  const fieldLabels = form.fields.map(f => f.label);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Inzendingen: {form.title}</h1>
        <Link to="/admin/forms" className="btn btn-secondary">Terug</Link>
      </div>

      <p>{submissions.length} inzending(en)</p>

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Ingediend door</th>
              <th>Datum</th>
              {fieldLabels.map(l => <th key={l}>{l}</th>)}
            </tr>
          </thead>
          <tbody>
            {submissions.map((s, i) => (
              <tr key={s.id}>
                <td>{i + 1}</td>
                <td>{s.submitted_by || '-'}</td>
                <td>{new Date(s.created_at).toLocaleString('nl-NL')}</td>
                {form.fields.map(f => (
                  <td key={f.name}>
                    {typeof s.data[f.name] === 'boolean' ? (s.data[f.name] ? 'Ja' : 'Nee') : (s.data[f.name] || '-')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
