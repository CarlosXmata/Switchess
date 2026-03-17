import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { z } from 'zod';
import { initDb } from './db.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

const riskSchema = z.object({
  name: z.string().min(3).max(120),
  description: z.string().min(10).max(500),
  impact: z.number().int().min(1).max(5),
  probability: z.number().int().min(1).max(5),
  area: z.string().min(2).max(100)
});

const calculateLevel = (impact, probability) => {
  const score = impact * probability;
  if (score >= 15) return 'Alto';
  if (score >= 8) return 'Medio';
  return 'Bajo';
};

const serializeRisk = (risk) => ({
  ...risk,
  level: calculateLevel(risk.impact, risk.probability),
  score: risk.impact * risk.probability
});

const statusSchema = z.object({
  status: z.enum(['Activo', 'En seguimiento', 'Mitigado', 'Crítico'])
});

const start = async () => {
  const db = await initDb();

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  app.get('/api/risks', async (_req, res, next) => {
    try {
      const risks = await db.all('SELECT * FROM risks ORDER BY datetime(createdAt) DESC');
      res.json(risks.map(serializeRisk));
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/risks', async (req, res, next) => {
    try {
      const parsed = riskSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
      }

      const now = new Date().toISOString();
      const payload = parsed.data;
      const result = await db.run(
        'INSERT INTO risks (name, description, impact, probability, area, status, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        payload.name,
        payload.description,
        payload.impact,
        payload.probability,
        payload.area,
        'Activo',
        now,
        now
      );

      const risk = await db.get('SELECT * FROM risks WHERE id = ?', result.lastID);
      return res.status(201).json(serializeRisk(risk));
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/risks/:id', async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      if (Number.isNaN(id)) return res.status(400).json({ message: 'ID inválido' });

      const current = await db.get('SELECT * FROM risks WHERE id = ?', id);
      if (!current) return res.status(404).json({ message: 'Riesgo no encontrado' });

      const parsed = statusSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
      }

      const now = new Date().toISOString();
      await db.run('UPDATE risks SET status = ?, updatedAt = ? WHERE id = ?', parsed.data.status, now, id);

      const updated = await db.get('SELECT * FROM risks WHERE id = ?', id);
      return res.json(serializeRisk(updated));
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/dashboard', async (_req, res, next) => {
    try {
      const risks = (await db.all('SELECT * FROM risks')).map(serializeRisk);
      const active = risks.filter((risk) => risk.status !== 'Mitigado');
      const summary = {
        total: risks.length,
        active: active.length,
        mitigated: risks.filter((risk) => risk.status === 'Mitigado').length,
        critical: risks.filter((risk) => risk.level === 'Alto' && risk.status !== 'Mitigado').length
      };

      const levelBreakdown = risks.reduce(
        (acc, risk) => {
          acc[risk.level] += 1;
          return acc;
        },
        { Alto: 0, Medio: 0, Bajo: 0 }
      );

      res.json({ summary, levelBreakdown });
    } catch (err) {
      next(err);
    }
  });

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ message: 'Ocurrió un error inesperado.' });
  });

  app.listen(PORT, () => {
    console.log(`Risk API running at http://localhost:${PORT}`);
  });
};

start().catch((err) => {
  console.error('No fue posible iniciar el servidor:', err);
  process.exit(1);
});
