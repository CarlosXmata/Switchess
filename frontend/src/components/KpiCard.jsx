export default function KpiCard({ title, value, tone = 'blue' }) {
  const toneStyles = {
    blue: 'bg-blue-50 text-blue-700',
    red: 'bg-red-50 text-red-700',
    green: 'bg-emerald-50 text-emerald-700',
    gray: 'bg-slate-100 text-slate-700'
  };

  return (
    <article className="card p-4">
      <p className="text-sm text-slate-500">{title}</p>
      <p className={`mt-3 inline-flex rounded-full px-3 py-1 text-2xl font-bold ${toneStyles[tone]}`}>{value}</p>
    </article>
  );
}
