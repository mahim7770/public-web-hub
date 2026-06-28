# Architecture

The Data Reliability Command Center follows a simple operating model:

1. Define a data contract for each critical dataset.
2. Run checks after scheduled pipeline execution.
3. Store reliability results in a queryable results table.
4. Surface scorecards and incidents to engineering and business owners.
5. Feed incident outcomes back into stronger contracts and runbooks.

## Logical Flow

```mermaid
flowchart LR
    Sources["Source systems"] --> Pipelines["Airflow / Databricks / dbt / Snowflake Tasks"]
    Pipelines --> Tables["Warehouse and lakehouse datasets"]
    Contracts["Data contracts"] --> Validator["Validation engine"]
    Tables --> Validator
    Validator --> Results["Reliability results store"]
    Results --> Dashboard["Command center"]
    Results --> Gate["CI / release gate"]
    Results --> Incidents["Incident queue"]
    Incidents --> Runbooks["Runbooks and postmortems"]
    Runbooks --> Contracts
```

## Production Data Sources

In a real deployment, the JSON demo files would be replaced by:

- Snowflake `QUERY_HISTORY`, `TASK_HISTORY`, row counts, and reconciliation queries.
- Databricks job runs, Delta expectations, Unity Catalog metadata, and cluster metrics.
- Airflow, Dagster, or Prefect run metadata.
- dbt artifacts and test results.
- Great Expectations, Soda, or custom data quality outputs.
- Incident-management data from Jira, ServiceNow, PagerDuty, or Opsgenie.

## Reliability Dimensions

- Freshness: dataset arrived inside its business SLA.
- Volume: row counts fit expected patterns.
- Schema: required columns and types remain stable.
- Uniqueness: keys remain unique enough for downstream joins.
- Reconciliation: source and target business totals match within tolerance.

## Remote-Team Value

The command center gives distributed teams one shared view of data platform health. Engineers can triage, managers can see risk, and analytics/AI consumers can understand whether a dataset is safe to use.

