const api = {
  getDashboard: () => fetch('/api/dashboard').then(parseResponse),
  getRisks: () => fetch('/api/risks').then(parseResponse),
  createRisk: (payload) =>
    fetch('/api/risks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(parseResponse),
  updateRiskStatus: (id, status) =>
    fetch(`/api/risks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    }).then(parseResponse)
};

function parseResponse(response) {
  return response.json().then((data) => {
    if (!response.ok) throw new Error(data.message || 'Error inesperado');
    return data;
  });
}

function getLevel(score) {
  if (score >= 15) return 'Alto';
  if (score >= 8) return 'Medio';
  return 'Bajo';
}

function levelClass(level) {
  return level === 'Alto' ? 'badge-alto' : level === 'Medio' ? 'badge-medio' : 'badge-bajo';
}

const state = {
  risks: [],
  dashboard: { summary: {}, levelBreakdown: { Alto: 0, Medio: 0, Bajo: 0 } }
};

function renderKpis() {
  const target = document.getElementById('kpis');
  const { summary } = state.dashboard;
  const items = [
    ['Riesgos totales', summary.total || 0],
    ['Activos', summary.active || 0],
    ['Mitigados', summary.mitigated || 0],
    ['Críticos', summary.critical || 0]
  ];

  target.innerHTML = items
    .map(
      ([name, value]) => `
      <article class="kpi">
        <div>${name}</div>
        <div class="kpi-value">${value}</div>
      </article>
    `
    )
    .join('');
}

function renderAlert() {
  const critical = state.risks.filter((risk) => risk.level === 'Alto' && risk.status !== 'Mitigado').length;
  const el = document.getElementById('alertBox');
  if (critical > 0) {
    el.classList.remove('hidden');
    el.textContent = `⚠️ Hay ${critical} riesgo(s) crítico(s) activo(s). Prioriza su tratamiento.`;
  } else {
    el.classList.add('hidden');
    el.textContent = '';
  }
}

function renderBars() {
  const levels = state.dashboard.levelBreakdown;
  const max = Math.max(levels.Alto, levels.Medio, levels.Bajo, 1);
  const target = document.getElementById('levelBars');

  const rows = [
    ['Alto', 'bar-alto', levels.Alto],
    ['Medio', 'bar-medio', levels.Medio],
    ['Bajo', 'bar-bajo', levels.Bajo]
  ];

  target.innerHTML = rows
    .map(
      ([name, klass, value]) => `
      <div class="row">
        <div class="bar-top"><span>${name}</span><span>${value}</span></div>
        <div class="bar-track"><div class="bar-fill ${klass}" style="width:${(value / max) * 100}%"></div></div>
      </div>
    `
    )
    .join('');
}

function renderMatrix() {
  const target = document.getElementById('matrix');
  const impacts = [5, 4, 3, 2, 1];
  const probs = [1, 2, 3, 4, 5];
  const rows = impacts
    .map((impact) => {
      const cols = probs
        .map((p) => {
          const score = impact * p;
          const klass = score >= 15 ? 'score-high' : score >= 8 ? 'score-mid' : 'score-low';
          return `<td class="${klass}">${score}</td>`;
        })
        .join('');
      return `<tr><td>${impact}</td>${cols}</tr>`;
    })
    .join('');

  target.innerHTML = `
    <table class="matrix">
      <thead><tr><th>Impacto \\ Prob.</th>${probs.map((p) => `<th>${p}</th>`).join('')}</tr></thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

function renderRisks() {
  const tbody = document.getElementById('riskRows');
  tbody.innerHTML = state.risks
    .map((risk) => {
      return `
      <tr>
        <td><strong>${risk.name}</strong><br /><small>${risk.description}</small></td>
        <td>${risk.area}</td>
        <td><span class="badge ${levelClass(risk.level)}">${risk.level}</span></td>
        <td>${risk.status}</td>
        <td>
          <select data-risk-id="${risk.id}">
            ${['Activo', 'En seguimiento', 'Mitigado', 'Crítico']
              .map((status) => `<option value="${status}" ${status === risk.status ? 'selected' : ''}>${status}</option>`)
              .join('')}
          </select>
        </td>
      </tr>
    `;
    })
    .join('');

  tbody.querySelectorAll('select').forEach((select) => {
    select.addEventListener('change', async (event) => {
      const id = Number(event.target.getAttribute('data-risk-id'));
      try {
        await api.updateRiskStatus(id, event.target.value);
        await loadAll();
      } catch (error) {
        alert(error.message);
      }
    });
  });
}

function renderAll() {
  renderKpis();
  renderAlert();
  renderBars();
  renderMatrix();
  renderRisks();
}

async function loadAll() {
  const [dashboard, risks] = await Promise.all([api.getDashboard(), api.getRisks()]);
  state.dashboard = dashboard;
  state.risks = risks;
  renderAll();
}

function initForm() {
  const form = document.getElementById('riskForm');
  const preview = document.getElementById('riskPreview');
  const dateInput = form.querySelector('input[name="date"]');
  dateInput.value = new Date().toISOString().slice(0, 10);

  const updatePreview = () => {
    const impact = Number(form.impact.value);
    const probability = Number(form.probability.value);
    const score = impact * probability;
    preview.textContent = `Nivel estimado: ${getLevel(score)} (score ${score})`;
  };

  form.impact.addEventListener('input', updatePreview);
  form.probability.addEventListener('input', updatePreview);
  updatePreview();

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const payload = {
      name: form.name.value.trim(),
      description: form.description.value.trim(),
      impact: Number(form.impact.value),
      probability: Number(form.probability.value),
      area: form.area.value.trim(),
      date: form.date.value
    };

    try {
      await api.createRisk(payload);
      form.reset();
      dateInput.value = new Date().toISOString().slice(0, 10);
      form.impact.value = 3;
      form.probability.value = 3;
      updatePreview();
      await loadAll();
    } catch (error) {
      alert(error.message);
    }
  });
}

initForm();
loadAll().catch((error) => alert(error.message));
