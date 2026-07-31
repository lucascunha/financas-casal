variable "google_client_id" {
  description = "Google OAuth 2.0 Client ID"
  type        = string
}

variable "google_client_secret" {
  description = "Google OAuth 2.0 Client Secret"
  type        = string
  sensitive   = true
}

# Emails separados por vírgula. Ex: "lucas@gmail.com,ana@gmail.com"
variable "allowed_emails" {
  description = "Emails autorizados a acessar o app (separados por vírgula)"
  type        = string
}
