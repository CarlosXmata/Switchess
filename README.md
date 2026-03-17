# Switchess - Plataforma de Cultura de Riesgos Tecnológicos

Aplicación web full stack para fomentar la cultura de riesgos tecnológicos en organizaciones con baja madurez de gestión.

## Arquitectura

- **Frontend**: React + Vite + TailwindCSS (`/frontend`)
- **Backend**: Node.js + Express + SQLite (`/backend`)
- **Base de datos**: SQLite local con seed automático para demo
- **API REST**:
  - `GET /api/dashboard`: KPIs y distribución de riesgos
  - `GET /api/risks`: listado de riesgos
  - `POST /api/risks`: registro de riesgo
  - `PATCH /api/risks/:id`: actualización de estado

## Funcionalidades implementadas

- Dashboard principal con KPIs y barra por nivel de riesgo.
- Registro de riesgos con cálculo automático (impacto x probabilidad).
- Matriz de riesgos visual con códigos de color (verde, amarillo, rojo).
- Alertas visuales para riesgos críticos.
- Gestión de riesgos: actualización de estado y mitigación.
- Módulo educativo en formato microlearning con ejemplos reales.
- Validaciones de formularios y manejo de errores API.
- Mock data inicial para iniciar sin carga manual.

## Ejecutar el proyecto

### 1) Backend

```bash
cd backend
npm install
npm run dev
```

Servidor API por defecto en `http://localhost:4000`.

### 2) Frontend

En otra terminal:

```bash
cd frontend
npm install
npm run dev
```

App disponible en `http://localhost:5173`.

> Si necesitas cambiar la URL del backend, crea `frontend/.env` con:
>
> `VITE_API_URL=http://localhost:4000`

## Notas de seguridad básica

- Validación de payload con Zod.
- Cabeceras de seguridad con Helmet.
- CORS habilitado para entorno de demo.
- Manejo de errores centralizado.

## Próximos pasos sugeridos (producción)

- Autenticación (SSO/LDAP) y control de roles.
- Trazabilidad/auditoría de cambios.
- Riesgo residual e integración con planes de tratamiento.
- Integración con correo/Teams para alertas reales.
- Reportes para marcos ISO 27001 / NIST / COBIT.
