variable "vercel_team_id" {
  description = "Optional Vercel team ID. Leave null for a personal account."
  type        = string
  default     = null
}

variable "project_name" {
  description = "Vercel project name."
  type        = string
  default     = "terwsf-hgov"
}

variable "github_repository" {
  description = "Optional GitHub repository in owner/name form."
  type        = string
  default     = "mrityunjai01/terwsf"
}

variable "production_branch" {
  description = "Git branch used for production deployments."
  type        = string
  default     = "main"
}

variable "site_url" {
  description = "Canonical public site URL, without a trailing slash."
  type        = string
}

variable "production_transaction_pooler_url" {
  description = "Supabase transaction-pooler URL used by production Vercel runtime functions."
  type        = string
  sensitive   = true
}

variable "non_production_transaction_pooler_url" {
  description = "Supabase transaction-pooler URL used by preview Vercel runtime functions."
  type        = string
  sensitive   = true
}

variable "production_domain" {
  description = "Optional custom production domain, for example news.example.com."
  type        = string
  default     = null
}
