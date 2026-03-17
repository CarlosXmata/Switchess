const cellColor = (score) => {
  if (score >= 15) return 'bg-red-200 text-red-900';
  if (score >= 8) return 'bg-amber-200 text-amber-900';
  return 'bg-emerald-200 text-emerald-900';
};

export default function RiskMatrix() {
  const values = [5, 4, 3, 2, 1];

  return (
    <section className="card p-4">
      <h3 className="text-lg font-semibold text-slate-800">Matriz de riesgos (Impacto x Probabilidad)</h3>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-center text-sm">
          <thead>
            <tr>
              <th className="p-2 text-left">Impacto \ Prob.</th>
              {[1, 2, 3, 4, 5].map((probability) => (
                <th key={probability} className="p-2">
                  {probability}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {values.map((impact) => (
              <tr key={impact}>
                <td className="p-2 font-medium text-left">{impact}</td>
                {[1, 2, 3, 4, 5].map((probability) => {
                  const score = impact * probability;
                  return (
                    <td key={`${impact}-${probability}`} className="p-2">
                      <span className={`inline-flex min-w-10 justify-center rounded px-2 py-1 font-semibold ${cellColor(score)}`}>
                        {score}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
