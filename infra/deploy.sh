#!/bin/bash
# Constrói o frontend e faz deploy na AWS após o terraform apply.
# Uso: ./deploy.sh
set -e

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

echo "==> Lendo outputs do Terraform..."
cd "$SCRIPT_DIR"
CLOUDFRONT_URL=$(terraform output -raw cloudfront_url)
S3_BUCKET=$(terraform output -raw s3_bucket)
CF_DIST_ID=$(terraform output -raw cloudfront_distribution_id)
API_URL=$(terraform output -raw api_url)
COGNITO_CLIENT_ID=$(terraform output -raw cognito_client_id)
COGNITO_DOMAIN=$(terraform output -raw cognito_domain)

echo "==> Gerando .env.production..."
cat > "$PROJECT_DIR/.env.production" <<EOF
VITE_API_URL=$API_URL
VITE_COGNITO_CLIENT_ID=$COGNITO_CLIENT_ID
VITE_COGNITO_DOMAIN=$COGNITO_DOMAIN
EOF

echo "==> Construindo frontend..."
cd "$PROJECT_DIR"
npm run build

echo "==> Enviando para S3..."
aws s3 sync dist/ "s3://$S3_BUCKET/" --delete --cache-control "max-age=31536000,immutable"
# index.html sem cache (sempre busca a versão mais recente)
aws s3 cp dist/index.html "s3://$S3_BUCKET/index.html" \
  --cache-control "no-cache,no-store,must-revalidate"

echo "==> Invalidando CloudFront..."
aws cloudfront create-invalidation --distribution-id "$CF_DIST_ID" --paths "/*" > /dev/null

echo ""
echo "✓ Deploy concluído!"
echo "  URL: $CLOUDFRONT_URL"
