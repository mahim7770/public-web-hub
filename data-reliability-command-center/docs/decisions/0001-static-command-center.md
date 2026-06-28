# ADR 0001: Start With A Static Command Center

## Status

Accepted

## Context

This portfolio project needs to be easy for recruiters and hiring managers to inspect without cloud credentials, paid services, or a complex setup process.

## Decision

Use a static dashboard powered by versioned JSON fixtures and a small validation script.

## Consequences

- The project is simple to run locally.
- The UI can be hosted on GitHub Pages.
- The data model is clear and inspectable.
- Production integration points remain documented without requiring secrets.
- Later versions can add API ingestion from Snowflake, Databricks, Airflow, dbt, or observability tools.

