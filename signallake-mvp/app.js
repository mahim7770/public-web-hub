const datasets = [
  {
    id: "payments",
    name: "Payments Fact Hourly",
    domain: "Finance operations",
    purpose: "Hourly payment authorization and settlement metrics used by finance, risk, and executive dashboards.",
    score: 71,
    owner: "Finance Data Platform",
    severity: "Critical",
    eta: "42 minutes",
    freshnessLag: 48,
    duplicateRate: 2.7,
    missingFields: 1,
    incident: "Payment totals delayed",
    impact: "Downstream dashboards may undercount settlement totals for the last two refresh windows.",
    recommendation: "Pause executive reporting, rerun the settlement ingest, and compare processor totals before reopening AI summaries."
  },
  {
    id: "claims",
    name: "Claims Daily Mart",
    domain: "Healthcare analytics",
    purpose: "Daily claims, eligibility, and provider analytics consumed by operations and regulatory reporting.",
    score: 86,
    owner: "Claims Analytics",
    severity: "High",
    eta: "Today 3:00 PM",
    freshnessLag: 180,
    duplicateRate: 0.4,
    missingFields: 0,
    incident: "Eligibility join drift",
    impact: "Provider-level dashboards may show incomplete attribution for the latest daily run.",
    recommendation: "Notify analytics consumers, rerun eligibility enrichment, and compare claim counts by provider group."
  },
  {
    id: "feature-store",
    name: "AI Feature Store Daily",
    domain: "AI readiness",
    purpose: "Curated customer and transaction features prepared for scoring, segmentation, and model experimentation.",
    score: 88,
    owner: "ML Platform",
    severity: "Medium",
    eta: "1 hour",
    freshnessLag: 75,
    duplicateRate: 0.2,
    missingFields: 2,
    incident: "Feature schema changed",
    impact: "New model training runs may silently drop two behavioral features unless reviewed.",
    recommendation: "Block automated training, review feature definitions with the model owner, and update the contract."
  },
  {
    id: "sales",
    name: "Revenue Pipeline Weekly",
    domain: "Go-to-market",
    purpose: "Weekly booked revenue, pipeline movement, forecast category, and renewal risk reporting.",
    score: 96,
    owner: "Revenue Operations",
    severity: "Normal",
    eta: "No active incident",
    freshnessLag: 22,
    duplicateRate: 0.1,
    missingFields: 0,
    incident: "No active incident",
    impact: "Dataset is inside contract and safe for weekly reporting.",
    recommendation: "Keep automated monitoring active and review contract thresholds at month end."
  }
];

const state = {
  selectedId: "payments",
  contract: {
    freshness: 30,
    volumeTolerance: 15,
    schemaStrictness: "strict",
    aiUsage: "blocked"
  }
};

const els = {
  list: document.querySelector("#dataset-list"),
  count: document.querySelector("#dataset-count"),
  domain: document.querySelector("#dataset-domain"),
  name: document.querySelector("#dataset-name"),
  purpose: document.querySelector("#dataset-purpose"),
  score: document.querySelector("#trust-score"),
  freshness: document.querySelector("#freshness-control"),
  volume: document.querySelector("#volume-control"),
  volumeLabel: document.querySelector("#volume-label"),
  schema: document.querySelector("#schema-control"),
  ai: document.querySelector("#ai-control"),
  runScan: document.querySelector("#run-scan"),
  ownerReview: document.querySelector("#owner-review"),
  reset: document.querySelector("#reset-contract"),
  freshnessResult: document.querySelector("#freshness-result"),
  freshnessDetail: document.querySelector("#freshness-detail"),
  qualityResult: document.querySelector("#quality-result"),
  qualityDetail: document.querySelector("#quality-detail"),
  aiResult: document.querySelector("#ai-result"),
  aiDetail: document.querySelector("#ai-detail"),
  incidentTitle: document.querySelector("#incident-title"),
  incidentCopy: document.querySelector("#incident-copy"),
  severity: document.querySelector("#severity"),
  owner: document.querySelector("#owner"),
  eta: document.querySelector("#eta"),
  brief: document.querySelector("#brief"),
  copyBrief: document.querySelector("#copy-brief"),
  copyStatus: document.querySelector("#copy-status")
};

function selectedDataset() {
  return datasets.find((dataset) => dataset.id === state.selectedId);
}

function calculateScore(dataset) {
  let score = dataset.score;

  if (dataset.freshnessLag > state.contract.freshness) {
    score -= Math.min(18, Math.round((dataset.freshnessLag - state.contract.freshness) / 6));
  } else {
    score += 4;
  }

  if (state.contract.schemaStrictness === "strict") {
    score -= dataset.missingFields * 5;
  }

  if (state.contract.schemaStrictness === "relaxed") {
    score += 3;
  }

  if (state.contract.volumeTolerance >= 25) {
    score += 3;
  }

  return Math.max(0, Math.min(99, score));
}

function statusClass(kind) {
  if (kind === "good") return "status-good";
  if (kind === "risk") return "status-risk";
  return "status-bad";
}

function setStatus(element, text, kind) {
  element.textContent = text;
  element.className = statusClass(kind);
}

function renderList() {
  els.count.textContent = `${datasets.length} monitored`;
  els.list.innerHTML = datasets
    .map((dataset) => {
      const active = dataset.id === state.selectedId ? " active" : "";
      return `
        <button class="dataset-button${active}" type="button" data-id="${dataset.id}">
          <strong>${dataset.name}</strong>
          <span>${dataset.purpose}</span>
          <small>${dataset.score}% baseline trust</small>
        </button>
      `;
    })
    .join("");
}

function renderBrief(dataset, score) {
  const aiDecision = score >= 92 ? "Safe for analytics and AI" : score >= 84 ? "Needs owner review before AI use" : "Blocked from AI use";
  els.brief.value = [
    `SignalLake brief: ${dataset.name}`,
    `Trust score: ${score}%`,
    `Decision: ${aiDecision}`,
    `Owner: ${dataset.owner}`,
    `Incident: ${dataset.incident}`,
    `Business impact: ${dataset.impact}`,
    `Recommended action: ${dataset.recommendation}`
  ].join("\n");
}

function render() {
  const dataset = selectedDataset();
  const score = calculateScore(dataset);
  const freshnessFailing = dataset.freshnessLag > state.contract.freshness;
  const qualityRisk = dataset.duplicateRate > 1 || dataset.missingFields > 0;
  const aiBlocked = score < 84 || (state.contract.aiUsage === "blocked" && dataset.severity !== "Normal");

  els.domain.textContent = dataset.domain;
  els.name.textContent = dataset.name;
  els.purpose.textContent = dataset.purpose;
  els.score.textContent = score;
  els.volumeLabel.textContent = `${state.contract.volumeTolerance}%`;

  setStatus(els.freshnessResult, freshnessFailing ? "Failing" : "Healthy", freshnessFailing ? "bad" : "good");
  els.freshnessDetail.textContent = freshnessFailing
    ? `Last successful load is ${dataset.freshnessLag} minutes old against a ${state.contract.freshness} minute SLA.`
    : `Last successful load is ${dataset.freshnessLag} minutes old and inside the current SLA.`;

  setStatus(els.qualityResult, qualityRisk ? "At risk" : "Healthy", qualityRisk ? "risk" : "good");
  els.qualityDetail.textContent = qualityRisk
    ? `${dataset.duplicateRate}% duplicate rate and ${dataset.missingFields} missing required field checks need review.`
    : "Schema, uniqueness, and reconciliation checks are inside contract.";

  setStatus(els.aiResult, aiBlocked ? "Blocked" : score >= 92 ? "Ready" : "Review", aiBlocked ? "bad" : score >= 92 ? "good" : "risk");
  els.aiDetail.textContent = aiBlocked
    ? "Dataset should not feed AI workflows until the active risk is reviewed."
    : score >= 92
      ? "Dataset is reliable enough for governed AI and analytics workflows."
      : "Owner review is recommended before automated AI usage.";

  els.incidentTitle.textContent = dataset.incident;
  els.incidentCopy.textContent = dataset.impact;
  els.severity.textContent = dataset.severity;
  els.owner.textContent = dataset.owner;
  els.eta.textContent = dataset.eta;

  renderBrief(dataset, score);
  renderList();
}

function updateContract() {
  state.contract.freshness = Number(els.freshness.value);
  state.contract.volumeTolerance = Number(els.volume.value);
  state.contract.schemaStrictness = els.schema.value;
  state.contract.aiUsage = els.ai.value;
  els.copyStatus.textContent = "";
  render();
}

els.list.addEventListener("click", (event) => {
  const button = event.target.closest("[data-id]");
  if (!button) return;
  state.selectedId = button.dataset.id;
  els.copyStatus.textContent = "";
  render();
});

[els.freshness, els.volume, els.schema, els.ai].forEach((control) => {
  control.addEventListener("input", updateContract);
});

els.runScan.addEventListener("click", () => {
  els.copyStatus.textContent = `Trust scan completed for ${selectedDataset().name}.`;
  render();
});

els.ownerReview.addEventListener("click", () => {
  state.contract.aiUsage = "review";
  els.ai.value = "review";
  els.copyStatus.textContent = "Owner review mode prepared.";
  render();
});

els.reset.addEventListener("click", () => {
  state.contract = {
    freshness: 30,
    volumeTolerance: 15,
    schemaStrictness: "strict",
    aiUsage: "blocked"
  };
  els.freshness.value = "30";
  els.volume.value = "15";
  els.schema.value = "strict";
  els.ai.value = "blocked";
  els.copyStatus.textContent = "Contract reset.";
  render();
});

els.copyBrief.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(els.brief.value);
    els.copyStatus.textContent = "Brief copied.";
  } catch {
    els.brief.select();
    els.copyStatus.textContent = "Brief selected for copying.";
  }
});

render();
