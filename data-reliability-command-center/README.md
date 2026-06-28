# Data Reliability Command Center

Production-shaped demo for monitoring data quality, freshness, SLA health, incident response, and dataset ownership across a cloud data platform.

This project is designed as a public portfolio asset for senior cloud data platform roles. It shows how a data engineer can turn invisible pipeline risk into an operational command center that analytics, AI, product, and executive teams can trust.

## What This Proves

- Designs reliability controls around business-critical datasets, not only pipelines.
- Uses data contracts to define freshness, volume, schema, uniqueness, and reconciliation expectations.
- Produces dataset scorecards, incident status, and SLA trends for operational ownership.
- Connects data quality checks with escalation, remediation, and postmortem workflows.
- Communicates clearly for async remote teams through docs, dashboards, and runbooks.

## Demo

Open `index.html` in a browser, or serve the folder locally:

```powershell
python -m http.server 5177
```

Then visit:

```text
http://localhost:5177
```

If Python is not on the system path, use any static web server. The dashboard has no backend requirement.

## Architecture

```mermaid
flowchart LR
    A["Cloud pipelines and warehouse tables"] --> B["Data contracts"]
    B --> C["Validation engine"]
    C --> D["Reliability results store"]
    D --> E["Command center dashboard"]
    D --> F["CI reliability gate"]
    D --> G["Incident workflow"]
    G --> H["Runbook and postmortem"]
    H --> B
```

## Repository Structure

```text
.
|-- index.html
|-- styles.css
|-- app.js
|-- data/
|   |-- reliability-metrics.json
|   `-- data-contracts.json
|-- docs/
|   |-- architecture.md
|   |-- runbook.md
|   |-- postmortem-template.md
|   `-- decisions/
|       `-- 0001-static-command-center.md
|-- scripts/
|   `-- validate-contracts.js
`-- SECURITY.md
```

## Dataset Checks

The demo models five reliability dimensions:

- Freshness: whether the dataset arrived inside its SLA window.
- Volume: whether row counts match expected historical bands.
- Schema: whether required columns and types are stable.
- Uniqueness: whether primary-key or natural-key duplicate rates are acceptable.
- Reconciliation: whether source-to-target totals match within tolerance.

## Local Validation

Run the contract validation script:

```powershell
node scripts/validate-contracts.js
```

The script reads `data/data-contracts.json` and `data/reliability-metrics.json`, evaluates thresholds, and prints a report of active incidents. Use strict mode when this should fail CI:

```powershell
node scripts/validate-contracts.js --strict
```

In a production repo, strict mode would run before deployment or after scheduled data loads.

## Production Adaptation

This static demo can be adapted into a real platform by replacing the JSON files with:

- Snowflake query history and task metadata.
- Databricks job runs and Delta table expectations.
- Airflow, Dagster, or Prefect orchestration metadata.
- Great Expectations, Soda, dbt tests, or custom validation outputs.
- Incident data from Jira, ServiceNow, PagerDuty, or Opsgenie.
- Observability events from Datadog, Monte Carlo, Bigeye, or OpenLineage.

## Interview Talking Point

"I built a Data Reliability Command Center demo to show how I think about production data ownership. The goal is not just writing checks; it is connecting data contracts, scorecards, incident workflows, CI gates, and stakeholder communication so teams can trust cloud data platforms at scale."

