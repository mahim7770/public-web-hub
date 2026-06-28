async function loadJson(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Unable to load ${path}`);
  }
  return response.json();
}

function statusClass(status) {
  return status.toLowerCase().replace(/\s+/g, "-");
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

function summarize(datasets, incidents) {
  const score = Math.round(
    datasets.reduce((total, dataset) => total + dataset.reliabilityScore, 0) / datasets.length
  );
  const breaches = datasets.filter((dataset) => dataset.health !== "healthy").length;
  const openIncidents = incidents.filter((incident) => incident.status !== "Resolved").length;
  const critical = datasets.some((dataset) => dataset.health === "critical");

  document.querySelector(".status-dot").style.background = critical ? "var(--red)" : "var(--green)";
  document.getElementById("platformStatus").textContent = critical
    ? "Attention required"
    : "Platform within operating range";
  document.getElementById("score").textContent = `${score}%`;
  document.getElementById("datasetCount").textContent = datasets.length;
  document.getElementById("incidentCount").textContent = openIncidents;
  document.getElementById("breachCount").textContent = breaches;
}

function renderDataset(dataset) {
  const checks = Object.entries(dataset.checks)
    .map(([name, check]) => `
      <div class="check">
        <span>${name}</span>
        <strong>${check.value}</strong>
      </div>
    `)
    .join("");

  return `
    <article class="dataset-card" data-health="${dataset.health}">
      <div class="dataset-top">
        <div>
          <h3>${dataset.name}</h3>
          <p>${dataset.owner} · ${dataset.domain} · refreshed ${formatDate(dataset.lastRun)}</p>
        </div>
        <span class="pill ${statusClass(dataset.health)}">${dataset.health}</span>
      </div>
      <div class="check-grid">${checks}</div>
    </article>
  `;
}

function renderDatasets(datasets, filter = "all") {
  const filtered = filter === "all"
    ? datasets
    : datasets.filter((dataset) => dataset.health === filter);

  document.getElementById("datasetList").innerHTML = filtered.map(renderDataset).join("");
}

function renderIncidents(incidents) {
  document.getElementById("incidentList").innerHTML = incidents.map((incident) => `
    <article class="incident-card ${statusClass(incident.severity)}">
      <div class="incident-top">
        <div>
          <h3>${incident.title}</h3>
          <p>${incident.dataset}</p>
        </div>
        <span class="pill ${statusClass(incident.severity)}">${incident.severity}</span>
      </div>
      <div class="incident-meta">
        <span>Owner: ${incident.owner}</span>
        <span>Status: ${incident.status}</span>
        <span>Opened: ${incident.opened}</span>
        <span>ETA: ${incident.eta}</span>
      </div>
    </article>
  `).join("");
}

function renderTrend(trend) {
  const max = 100;
  document.getElementById("trendChart").innerHTML = trend.map((point) => {
    const height = Math.max(16, Math.round((point.score / max) * 172));
    return `
      <div class="bar-wrap">
        <div class="bar" style="height:${height}px; --mobile-width:${point.score}%"></div>
        <span class="bar-label">${point.day} · ${point.score}%</span>
      </div>
    `;
  }).join("");
}

async function init() {
  const metrics = await loadJson("data/reliability-metrics.json");
  document.getElementById("lastRun").textContent = `Latest run: ${formatDate(metrics.latestRun)}`;
  summarize(metrics.datasets, metrics.incidents);
  renderDatasets(metrics.datasets);
  renderIncidents(metrics.incidents);
  renderTrend(metrics.trend);

  document.getElementById("healthFilter").addEventListener("change", (event) => {
    renderDatasets(metrics.datasets, event.target.value);
  });
}

init().catch((error) => {
  document.body.innerHTML = `<main class="shell"><section class="panel"><h1>Dashboard failed to load</h1><p>${error.message}</p></section></main>`;
});
