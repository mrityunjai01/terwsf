# Vercel infrastructure (`terra`)

This directory manages Vercel infrastructure with Terraform. It does not manage the PostgreSQL schema; Drizzle Kit owns database migrations.

## Responsibilities

- Vercel project and Next.js framework configuration
- Optional GitHub repository connection
- Production branch
- Preview and production runtime environment variables
- Optional custom production domain

## Secrets

Do not commit `terraform.tfvars`, `.tfstate`, `.tfstate.*`, or real credentials. Provide the Vercel token and database URL through CI secrets or environment variables.

`PRODUCTION_TRANSACTION_POOLER_URL` and `NON_PRODUCTION_TRANSACTION_POOLER_URL` are the runtime transaction-pooler URLs. `MIGRATION_SESSION_POOLER_URL` is used by Drizzle migrations and CI. `DIRECT_CONNECTION_URL` is not used. Supply secrets through protected environment/CI stores; never commit values.

## Use `.env.local` without putting secrets in Terraform files

Terraform does not automatically read Next.js dotenv files. Use the included wrapper to load `.env.local` at runtime and map application variables to Terraform's `TF_VAR_` convention:

```bash
./terra/terraform-env.sh plan -input=false
```

The wrapper reads the production and non-production transaction-pooler URLs, `VERCEL_SITE_URL`, and `VERCEL_API_TOKEN` from the selected env file. It exports the Terraform inputs for both runtime URLs. Keep `NEXT_PUBLIC_SITE_URL=http://localhost:3006` for local development and set `VERCEL_SITE_URL=https://wealthscapefinance.fyi` in `.env.prod`.

Use `.env.example` only for a dry configuration check; it contains placeholders and cannot provision a real Vercel project. The wrapper accepts another dotenv file with `ENV_FILE=/path/to/file` when needed.

## First setup

```bash
cd terra
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with real non-secret project values.
export VERCEL_API_TOKEN="..."
terraform init
terraform fmt -check
terraform plan -var-file=terraform.tfvars
terraform apply -var-file=terraform.tfvars
```

The complete plan flow is:

```bash
./terra/terraform-env.sh init
./terra/terraform-env.sh plan -input=false
```

The GitHub connection requires the Vercel GitHub integration to be installed. DNS records for a custom domain are managed by the DNS provider unless that provider is also added to Terraform.

## CI order

1. `terraform plan` and review the infrastructure change.
2. `terraform apply` from the protected infrastructure workflow.
3. Run `npm run db:migrate` with `MIGRATION_SESSION_POOLER_URL` supplied as a CI secret.
4. Deploy through the connected Vercel Git repository.

For a team account, set `vercel_team_id` and keep it consistent for all Vercel resources.

## Git pre-push verification

The repository includes a versioned `.githooks/pre-push` hook. Enable it once from the repository root:

```bash
git config core.hooksPath .githooks
```

Every push will then run `npm run verify`, which checks Prettier formatting, ESLint, TypeScript, and the Next.js production build.
