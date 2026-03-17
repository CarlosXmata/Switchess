const levelStyle = {
  Alto: 'bg-red-100 text-red-700',
  Medio: 'bg-amber-100 text-amber-700',
  Bajo: 'bg-emerald-100 text-emerald-700'
};

export default function RiskTable({ risks, onStatusChange }) {
  return (
    <section className="card p-4">
      <h3 className="text-lg font-semibold text-slate-800">Gestión de riesgos</h3>
      <div className="mt-4 overflow-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-slate-500">
              <th className="p-2">Riesgo</th>
              <th className="p-2">Área</th>
              <th className="p-2">Nivel</th>
              <th className="p-2">Estado</th>
              <th className="p-2">Acción</th>
            </tr>
          </thead>
          <tbody>
            {risks.map((risk) => (
              <tr key={risk.id} className="border-t border-slate-200">
                <td className="p-2">
                  <p className="font-medium text-slate-700">{risk.name}</p>
                  <p className="text-xs text-slate-500">{risk.description}</p>
                </td>
                <td className="p-2">{risk.area}</td>
                <td className="p-2">
                  <span className={`rounded px-2 py-1 text-xs font-semibold ${levelStyle[risk.level]}`}>{risk.level}</span>
                </td>
                <td className="p-2">{risk.status}</td>
                <td className="p-2">
                  <select
                    className="rounded border border-slate-300 p-1"
                    value={risk.status}
                    onChange={(event) => onStatusChange(risk.id, event.target.value)}
                  >
                    {['Activo', 'En seguimiento', 'Mitigado', 'Crítico'].map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
