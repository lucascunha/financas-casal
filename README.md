# Reserva Familiar

Aplicação web para gestão financeira compartilhada entre o casal. Permite cadastrar instituições financeiras, acompanhar aplicações, calcular rendimentos estimados com base no CDI e visualizar o patrimônio consolidado em tempo real — com dados sincronizados entre os dois titulares.

## Funcionalidades

- **Dashboard** com patrimônio total, rendimento mensal/anual estimado e gráficos por instituição e titular
- **Instituições e aplicações** — hierarquia Instituição → Aplicações, com cartões expansíveis
- **Cálculo automático** de taxa anual equivalente e rendimento com base no % do CDI configurado
- **Indicador de atualização** — sinaliza aplicações desatualizadas (30 e 60 dias)
- **Filtros** por titular e busca por nome
- **Backup e restauração** — exporta/importa JSON com todos os dados
- **Login com Google** — acesso restrito aos emails autorizados

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend | React 19 + TypeScript + Vite 8 |
| Estilos | Tailwind CSS 4 |
| Estado global | Zustand 5 |
| Formulários | React Hook Form + Zod 4 |
| Gráficos | Recharts |
| Roteamento | React Router 7 |
| Auth | AWS Cognito + Google OAuth 2.0 (PKCE) |
| API | AWS API Gateway HTTP + Lambda (Node.js 20) |
| Banco de dados | AWS DynamoDB (single-table design) |
| Hosting | AWS S3 + CloudFront |
| Infraestrutura | Terraform |

Custo estimado na AWS: **< $0,10/mês** para uso doméstico.

**URL de produção:** https://financas.lucasdcunha.com.br

## Desenvolvimento local

```bash
npm install
npm run dev
# http://localhost:5173
```

O login com Google funciona em desenvolvimento — `localhost:5173` está registrado como callback no Cognito.

## Deploy na AWS

### Primeira vez

```bash
cd infra
terraform init

terraform apply \
  -var="google_client_id=SEU_CLIENT_ID" \
  -var="google_client_secret=SEU_CLIENT_SECRET" \
  -var="allowed_emails=email1@gmail.com,email2@gmail.com"

bash deploy.sh
```

### Atualizações de código

```bash
cd infra && bash deploy.sh
```

O script lê os outputs do Terraform, gera o `.env.production`, faz o build e sincroniza com o S3, e invalida o cache do CloudFront automaticamente.

### Variáveis Terraform

| Variável | Descrição |
|---|---|
| `google_client_id` | Client ID do OAuth 2.0 no Google Cloud Console |
| `google_client_secret` | Client Secret correspondente |
| `allowed_emails` | Emails autorizados, separados por vírgula |

As credenciais são passadas via `terraform.tfvars` (excluído pelo `.gitignore`) e nunca devem ser commitadas.

### Domínio personalizado

A infraestrutura usa `financas.lucasdcunha.com.br` (DNS gerenciado pelo Cloudflare):

| Recurso | Detalhe |
|---|---|
| Certificado SSL | ACM (`us-east-1`) com validação DNS automática |
| CloudFront alias | `financas.lucasdcunha.com.br` → distribuição CloudFront |
| DNS | CNAME no Cloudflare em modo **DNS only** (sem proxy) |
| CAA | Registro `0 issue "amazon.com"` necessário para o ACM emitir o certificado |

## Estrutura do projeto

```
src/
├── api/           # Cliente HTTP autenticado (fetch + refresh de token)
├── auth/          # Fluxo OAuth 2.0 PKCE com Cognito (sem Amplify)
├── components/
│   ├── common/    # Button, Card, Modal, InstitutionCard, InstitutionFilters...
│   ├── charts/    # Gráficos Recharts (pizza, barras)
│   ├── dashboard/ # Cards de sumário
│   ├── forms/     # InstitutionForm, InvestmentForm, UpdateBalanceForm
│   └── layout/    # Sidebar, MobileNav, AppLayout (guarda de autenticação)
├── hooks/         # useFilteredInstitutions, useDashboardSummary
├── pages/         # Dashboard, Instituições, Configurações, Backup, Login, Callback
├── services/      # Camada de acesso à API (institution, investment, settings, backup)
├── store/         # useAppStore — estado global com ações assíncronas (Zustand)
├── types/         # Tipos de domínio: Institution, Investment, InstitutionWithMetrics...
└── utils/         # calculations.ts, formatters.ts, generateId.ts

infra/
├── lambda/        # index.js (API) e preSignUp.js (trigger Cognito)
├── *.tf           # Recursos Terraform (Cognito, DynamoDB, Lambda, API GW, S3, CF)
└── deploy.sh      # Build + sync S3 + invalidação CloudFront
```

## Arquitetura de dados

```
Institution (Instituição)
└── Investment[] (Aplicações: Saldo Disponível, CDB, Caixinha, Tesouro Direto...)
     └── BalanceHistoryEntry[] (Histórico de atualizações de saldo)
```

Todos os dados ficam no DynamoDB com chave de partição `family-main`, compartilhada entre os titulares. A chave de ordenação identifica o tipo de entidade: `INSTITUTION#<id>`, `INVESTMENT#<id>`, `HISTORY#<id>`, `SETTINGS#main`.

## Fórmulas financeiras

```
Taxa anual  = CDI_atual × (% do CDI / 100)
Taxa mensal = (1 + taxa_anual)^(1/12) − 1

Rendimento mensal = saldo × taxa_mensal
Rendimento anual  = saldo × taxa_anual

CDI médio (instituição) = Σ(saldo × % CDI) / patrimônio_da_instituição
```

## Indicador de atualização

| Status | Critério |
|---|---|
| 🟢 Atualizada | Saldo atualizado há até 30 dias |
| 🟡 Atenção | Entre 31 e 60 dias |
| 🔴 Desatualizada | Mais de 60 dias sem atualização |
