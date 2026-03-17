import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { api } from './services/api';
import KpiCard from './components/KpiCard';
import RiskForm from './components/RiskForm';
import RiskMatrix from './components/RiskMatrix';
import EducationModule from './components/EducationModule';
import RiskTable from './components/RiskTable';

function SimpleBarChart({ levels }) {
  const bars = [
    { key: 'Alto', color: 'bg-red-500' },
    { key: 'Medio', color: 'bg-amber-500' },
    { key: 'Bajo', color: 'bg-emerald-500' }
  ];

  const maxValue = Math.max(...Object.values(levels), 1);

  return (
    <div className="card p-4">
      <h3 className="text-lg font-semibold text-slate-800">Indicadores por nivel de riesgo</h3>
      <div className="mt-4 space-y-3">
        {bars.map((bar) => (
          <div key={bar.key}>
            <div className="flex justify-between text-sm text-slate-600">
              <span>{bar.key}</span>
              <span>{levels[bar.key] || 0}</span>
            </div>
            <div className="mt-1 h-3 w-full rounded bg-slate-100">
              <div className={`h-3 rounded ${bar.color}`} style={{ width: `${((levels[bar.key] || 0) / maxValue) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [risks, setRisks] = useState([]);
  const [dashboard, setDashboard] = useState({ summary: {}, levelBreakdown: { Alto: 0, Medio: 0, Bajo: 0 } });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadData = async () => {
    try {
      const [riskData, dashboardData] = await Promise.all([api.getRisks(), api.getDashboard()]);
      setRisks(riskData);
      setDashboard(dashboardData);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const criticalRisks = useMemo(() => risks.filter((risk) => risk.level === 'Alto' && risk.status !== 'Mitigado'), [risks]);

  const handleCreateRisk = async (formData) => {
    setLoading(true);
    try {
      await api.createRisk(formData);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.updateRiskStatus(id, status);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="mx-auto max-w-7xl p-4 md:p-8">
      <header className="mb-6 rounded-2xl bg-brand-500 p-6 text-white shadow">
        <h1 className="text-2xl font-bold md:text-3xl">Plataforma de Cultura de Riesgos Tecnológicos</h1>
        <p className="mt-2 text-blue-100">Educación, reporte y monitoreo de riesgos para toda la organización.</p>
      </header>

      {criticalRisks.length > 0 ? (
        <div className="mb-6 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <ShieldAlert className="mt-0.5" size={18} />
          <p>
            Hay <strong>{criticalRisks.length}</strong> riesgos críticos activos. Prioriza su tratamiento para proteger la operación.
          </p>
        </div>
      ) : null}

      {error ? (
        <div className="mb-4 flex items-center gap-2 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard title="Riesgos totales" value={dashboard.summary.total || 0} />
        <KpiCard title="Riesgos activos" value={dashboard.summary.active || 0} tone="gray" />
        <KpiCard title="Mitigados" value={dashboard.summary.mitigated || 0} tone="green" />
        <KpiCard title="Críticos" value={dashboard.summary.critical || 0} tone="red" />
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <SimpleBarChart levels={dashboard.levelBreakdown} />
        <RiskMatrix />
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2">
        <RiskForm onSubmit={handleCreateRisk} loading={loading} />
        <EducationModule />
      </section>

      <section className="mt-6">
        <RiskTable risks={risks} onStatusChange={handleStatusChange} />
      </section>
    </main>
  );
}
