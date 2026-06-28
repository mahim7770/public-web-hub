# Reliability Runbook

## Severity Levels

- High: tier-1 dataset is stale, materially wrong, or blocking revenue, compliance, executive reporting, or AI production workflows.
- Medium: tier-2 dataset is delayed or degraded but has a workaround.
- Low: informational issue, recovered warning, or documentation gap.

## Triage Steps

1. Confirm affected dataset, owner, latest successful run, and consumer impact.
2. Check orchestration status in Airflow, Databricks, dbt, or Snowflake Tasks.
3. Compare current row counts, source totals, and schema to the latest passing run.
4. Identify whether the failure is source availability, transformation logic, infrastructure, permissions, or downstream consumption.
5. Communicate status, ETA, and workaround to affected consumers.
6. Remediate, rerun, and verify contract checks.
7. Record root cause and prevention item.

## Example Communication

`payments_fact_hourly` is currently below reconciliation tolerance and delayed by 113 minutes. Revenue dashboards may be incomplete until the next verified run. The data platform team is investigating upstream payment extract variance and expects an update within 45 minutes.

## Prevention Checklist

- Add a narrower contract check if the failure mode was not detected early enough.
- Add source-level validation when source extract drift is the root cause.
- Improve retry or backfill automation if recovery was manual.
- Update dataset owner and consumer documentation.
- Add a postmortem for high-severity incidents.

