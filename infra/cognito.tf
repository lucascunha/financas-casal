resource "aws_cognito_user_pool" "main" {
  name = "reserva-familiar"

  # Google OAuth gerencia a verificação de identidade
  auto_verified_attributes = ["email"]

  lambda_config {
    pre_sign_up = aws_lambda_function.pre_sign_up.arn
  }

  # Usuários não criam conta com senha — somente via Google
  admin_create_user_config {
    allow_admin_create_user_only = true
  }
}

resource "aws_cognito_user_pool_domain" "main" {
  domain       = "reserva-familiar-149480"
  user_pool_id = aws_cognito_user_pool.main.id
}

resource "aws_cognito_identity_provider" "google" {
  user_pool_id  = aws_cognito_user_pool.main.id
  provider_name = "Google"
  provider_type = "Google"

  provider_details = {
    client_id                     = var.google_client_id
    client_secret                 = var.google_client_secret
    authorize_scopes              = "openid email profile"
    attributes_url                = "https://people.googleapis.com/v1/people/me?personFields="
    attributes_url_add_attributes = "true"
    authorize_url                 = "https://accounts.google.com/o/oauth2/v2/auth"
    oidc_issuer                   = "https://accounts.google.com"
    token_request_method          = "POST"
    token_url                     = "https://oauth2.googleapis.com/token"
  }

  attribute_mapping = {
    email    = "email"
    username = "sub"
    name     = "name"
    picture  = "picture"
  }
}

resource "aws_cognito_user_pool_client" "app" {
  name         = "reserva-familiar-web"
  user_pool_id = aws_cognito_user_pool.main.id

  # Cliente público (PKCE) — sem client secret
  generate_secret = false

  allowed_oauth_flows                  = ["code"]
  allowed_oauth_flows_user_pool_client = true
  allowed_oauth_scopes                 = ["openid", "email", "profile"]
  supported_identity_providers         = ["Google"]

  callback_urls = [
    "https://financas.lucasdcunha.com.br/callback",
    "https://${aws_cloudfront_distribution.frontend.domain_name}/callback",
    "http://localhost:5173/callback",
  ]

  logout_urls = [
    "https://financas.lucasdcunha.com.br/login",
    "https://${aws_cloudfront_distribution.frontend.domain_name}/login",
    "http://localhost:5173/login",
  ]

  # Tokens: access 8h, refresh 30 dias
  access_token_validity  = 8
  id_token_validity      = 8
  refresh_token_validity = 30

  token_validity_units {
    access_token  = "hours"
    id_token      = "hours"
    refresh_token = "days"
  }

  depends_on = [aws_cognito_identity_provider.google]
}
