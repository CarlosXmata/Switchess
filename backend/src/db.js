import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

export const initDb = async () => {
  const db = await open({
    filename: 'risk-culture.db',
    driver: sqlite3.Database
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS risks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      impact INTEGER NOT NULL,
      probability INTEGER NOT NULL,
      area TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Activo',
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    )
  `);

  const { total } = await db.get('SELECT COUNT(*) AS total FROM risks');

  if (total === 0) {
    const seedRisks = [
      ['Campaña de phishing interno', 'Se detectó un correo falso con solicitud de credenciales en el área de finanzas.', 5, 4, 'Finanzas', 'Crítico'],
      ['Pérdida de laptops sin cifrado', 'Equipos de ventas con información sensible no cuentan con cifrado de disco.', 4, 3, 'Ventas', 'Activo'],
      ['Acceso compartido a sistema legado', 'Varios usuarios utilizan una misma cuenta para acceder al ERP.', 3, 3, 'Operaciones', 'En seguimiento'],
      ['Sin respaldo validado en RRHH', 'No hay evidencia de restauración de backups del sistema de nómina.', 5, 2, 'Recursos Humanos', 'Activo']
    ];

    const now = new Date().toISOString();
    await db.exec('BEGIN');
    for (const row of seedRisks) {
      await db.run(
        'INSERT INTO risks (name, description, impact, probability, area, status, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        ...row,
        now,
        now
      );
    }
    await db.exec('COMMIT');
  }

  return db;
};
