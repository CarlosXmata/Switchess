# Switchess - Cultura de Riesgos Tecnológicos (HTML + CSS + JS + Python)

Sí: ahora el proyecto está implementado **solo con HTML, CSS, JavaScript y Python**, sin Node.js, sin React y sin dependencias externas.

## Arquitectura

- `app.py`: servidor HTTP en Python (API REST + archivos estáticos).
- `web/index.html`: interfaz principal.
- `web/styles.css`: estilo corporativo responsivo.
- `web/app.js`: lógica de UI, consumo de API y render dinámico.
- `data/risks.json`: almacenamiento local de riesgos (mock data inicial).

## Funcionalidades incluidas

1. **Dashboard principal**
   - Riesgos activos, mitigados, críticos, total.
   - Gráfico simple por nivel (alto/medio/bajo).
2. **Registro de riesgos**
   - Formulario amigable para usuarios no técnicos.
   - Cálculo automático de nivel por impacto x probabilidad.
3. **Matriz de riesgos**
   - Matriz impacto vs probabilidad con colores intuitivos.
4. **Módulo educativo**
   - Microlearning con ejemplos cotidianos.
5. **Alertas visuales**
   - Aviso de riesgos críticos activos.
6. **Gestión de riesgos**
   - Cambio de estado: Activo, En seguimiento, Mitigado, Crítico.

## Seguridad básica aplicada

- Validaciones de campos en backend.
- Validaciones de rango (impacto/probabilidad 1-5).
- Manejo de errores y respuestas HTTP consistentes.

## Cómo ejecutar

```bash
python3 app.py
```

Abrir:

- `http://localhost:8000` (web)
- `http://localhost:8000/health`
- `http://localhost:8000/api/risks`
- `http://localhost:8000/api/dashboard`

## Notas

- Este enfoque simplifica el despliegue para entornos corporativos con restricciones.
- Ideal para pilotos rápidos de cultura de riesgos.
