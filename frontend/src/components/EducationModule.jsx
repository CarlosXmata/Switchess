import { BookOpenText } from 'lucide-react';
import { educationContent } from '../data/education';

export default function EducationModule() {
  return (
    <section className="card p-4">
      <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-800">
        <BookOpenText size={20} /> Microlearning en riesgos tecnológicos
      </h3>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {educationContent.map((item) => (
          <article key={item.title} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <h4 className="font-semibold text-slate-800">{item.title}</h4>
            <p className="mt-2 text-sm text-slate-600">{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
