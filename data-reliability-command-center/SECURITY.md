# Security Notes

This demo uses synthetic data only. It does not contain customer data, credentials, tokens, or private infrastructure information.

## Production Hardening

For a real deployment:

- Store credentials in a managed secret store.
- Redact PII and financial values before sending metrics to logs or dashboards.
- Use role-based access for incident and dataset health views.
- Separate production and non-production reliability results.
- Audit access to reliability metadata when it reveals sensitive business operations.
- Treat contract definitions as reviewed code.

## Safe Portfolio Use

When adapting this project for public GitHub:

- Keep all datasets synthetic.
- Avoid real client names unless permission is explicit.
- Replace architecture details with generic reference patterns.
- Remove internal URLs, team names, incident IDs, and cloud account identifiers.

