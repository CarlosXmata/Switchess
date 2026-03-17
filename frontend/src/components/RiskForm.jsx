import { useState } from 'react';

const initialState = {
  name: '',
  description: '',
  impact: 3,
  probability: 3,
  area: '',
  date: new Date().toISOString().slice(0, 10)
};

export default function RiskForm({ onSubmit, loading }) {
  const [form, setForm] = useState(initialState);
  const [error, setError] = useState('');

  const score = Number(form.impact) * Number(form.probability);
  const level = score >= 15 ? 'Alto' : score >= 8 ? 'Medio' : 'Bajo';

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: name === 'impact' || name === 'probability' ? Number(value) : value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.name || !form.description || !form.area) {
      setError('Completa los campos obligatorios antes de enviar.');
      return;
    }

    setError('');
    await onSubmit(form);
    setForm({ ...initialState, date: new Date().toISOString().slice(0, 10) });
  };

  return (
    <section className="card p-4">
      <h3 className="text-lg font-semibold text-slate-800">Registro de riesgos</h3>
      <form className="mt-4 grid gap-3" onSubmit={handleSubmit}>
        <input className="rounded border border-slate-300 p-2" name="name" placeholder="Nombre del riesgo" value={form.name} onChange={handleChange} />
        <textarea className="rounded border border-slate-300 p-2" name="description" placeholder="Descripción" value={form.description} onChange={handleChange} rows={3} />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm text-slate-700">
            Impacto
            <input type="range" min="1" max="5" name="impact" value={form.impact} onChange={handleChange} className="w-full" />
            <span className="text-xs text-slate-500">Valor: {form.impact}</span>
          </label>
          <label className="text-sm text-slate-700">
            Probabilidad
            <input type="range" min="1" max="5" name="probability" value={form.probability} onChange={handleChange} className="w-full" />
            <span className="text-xs text-slate-500">Valor: {form.probability}</span>
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input className="rounded border border-slate-300 p-2" name="area" placeholder="Área afectada" value={form.area} onChange={handleChange} />
          <input className="rounded border border-slate-300 p-2" type="date" name="date" value={form.date} onChange={handleChange} />
        </div>
        <div className="rounded bg-blue-50 p-2 text-sm text-blue-700">
          Nivel de riesgo estimado: <strong>{level}</strong> (score: {score})
        </div>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button disabled={loading} className="rounded bg-brand-500 px-4 py-2 text-white hover:bg-brand-700 disabled:opacity-60" type="submit">
          {loading ? 'Guardando...' : 'Reportar riesgo'}
        </button>
      </form>
    </section>
  );
}
