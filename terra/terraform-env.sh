#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
env_file="${ENV_FILE:-$repo_root/.env.local}"

if [[ ! -f "$env_file" ]]; then
  echo "Missing env file: $env_file" >&2
  exit 1
fi

# Terraform does not load dotenv files itself. Load the local file into the
# process environment, then map application names to Terraform input names.
set +u
set -a
# shellcheck disable=SC1090
source "$env_file"
set +a
set -u

: "${PRODUCTION_TRANSACTION_POOLER_URL:?PRODUCTION_TRANSACTION_POOLER_URL must be set in $env_file}"
: "${NON_PRODUCTION_TRANSACTION_POOLER_URL:?NON_PRODUCTION_TRANSACTION_POOLER_URL must be set in $env_file}"
: "${VERCEL_API_TOKEN:?VERCEL_API_TOKEN must be set in $env_file}"

production_site_url="${VERCEL_SITE_URL:-${NEXT_PUBLIC_SITE_URL:-}}"
: "${production_site_url:?VERCEL_SITE_URL or NEXT_PUBLIC_SITE_URL must be set in $env_file}"

export TF_VAR_production_transaction_pooler_url="$(PRODUCTION_TRANSACTION_POOLER_URL="$PRODUCTION_TRANSACTION_POOLER_URL" node -e '
const raw = process.env.PRODUCTION_TRANSACTION_POOLER_URL;
const schemeEnd = raw.indexOf("://");
const at = raw.lastIndexOf("@");
if (schemeEnd < 0 || at < schemeEnd) {
  process.stdout.write(raw);
  process.exit(0);
}
const userInfoStart = schemeEnd + 3;
const userInfo = raw.slice(userInfoStart, at);
const separator = userInfo.indexOf(":");
if (separator < 0) {
  process.stdout.write(raw);
  process.exit(0);
}
const username = userInfo.slice(0, separator);
const password = userInfo.slice(separator + 1);
let encodedPassword = "";
for (let i = 0; i < password.length; i += 1) {
  const character = password[i];
  if (/[A-Za-z0-9._~-]/.test(character)) {
    encodedPassword += character;
  } else if (character === "%" && /^[0-9A-Fa-f]{2}$/.test(password.slice(i + 1, i + 3))) {
    encodedPassword += password.slice(i, i + 3);
    i += 2;
  } else {
    encodedPassword += encodeURIComponent(character);
  }
}
process.stdout.write(`${raw.slice(0, userInfoStart)}${username}:${encodedPassword}@${raw.slice(at + 1)}`);
')"
export TF_VAR_non_production_transaction_pooler_url="$(NON_PRODUCTION_TRANSACTION_POOLER_URL="$NON_PRODUCTION_TRANSACTION_POOLER_URL" node -e '
const raw = process.env.NON_PRODUCTION_TRANSACTION_POOLER_URL;
const schemeEnd = raw.indexOf("://");
const at = raw.lastIndexOf("@");
if (schemeEnd < 0 || at < schemeEnd) {
  process.stdout.write(raw);
  process.exit(0);
}
const userInfoStart = schemeEnd + 3;
const userInfo = raw.slice(userInfoStart, at);
const separator = userInfo.indexOf(":");
if (separator < 0) {
  process.stdout.write(raw);
  process.exit(0);
}
const username = userInfo.slice(0, separator);
const password = userInfo.slice(separator + 1);
let encodedPassword = "";
for (let i = 0; i < password.length; i += 1) {
  const character = password[i];
  if (/[A-Za-z0-9._~-]/.test(character)) encodedPassword += character;
  else if (character === "%" && /^[0-9A-Fa-f]{2}$/.test(password.slice(i + 1, i + 3))) {
    encodedPassword += password.slice(i, i + 3);
    i += 2;
  } else encodedPassword += encodeURIComponent(character);
}
process.stdout.write(`${raw.slice(0, userInfoStart)}${username}:${encodedPassword}@${raw.slice(at + 1)}`);
')"
export TF_VAR_site_url="$production_site_url"

exec terraform -chdir="$repo_root/terra" "$@"
