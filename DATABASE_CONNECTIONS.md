# Database connection variables

```text
PRODUCTION_TRANSACTION_POOLER_URL  Production Vercel runtime
NON_PRODUCTION_TRANSACTION_POOLER_URL  Local and preview runtime
MIGRATION_SESSION_POOLER_URL  Drizzle migrations and CI
DIRECT_CONNECTION_URL  Reserved and unused
```

Use transaction pooling for application runtime traffic. Use session pooling for migrations and CI. Do not configure or read `DIRECT_CONNECTION_URL`.
