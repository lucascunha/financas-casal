# Reserva Familiar

Painel financeiro para controle do patrimônio de um casal. Centraliza informações de múltiplas instituições financeiras em uma única tela, com cálculos automáticos de rendimento baseados no CDI.

---

## Tecnologias

| Tecnologia | Papel |
|---|---|
| React 19 + TypeScript | UI e tipagem |
| Vite 8 | Build e dev server |
| Tailwind CSS 4 | Estilos utilitários |
| Zustand | Estado global |
| React Hook Form + Zod 4 | Formulários com validação |
| Recharts | Gráficos |
| Lucide React | Ícones |
| React Router 7 | Navegação |

**Persistência:** localStorage (sem backend nesta versão).

---

## Como executar

```bash
npm install
npm run dev
```

A aplicação abre em `http://localhost:5173`.

### Build de produção

```bash
npm run build
npm run preview
```

---

## Estrutura do projeto

```
src/
├── types/         # Interfaces e tipos TypeScript
├── services/      # Acesso a dados (localStorage)
│   ├── storage.ts         # Abstração do localStorage
│   ├── accountService.ts  # CRUD de contas e histórico
│   ├── settingsService.ts # Configurações da aplicação
│   └── backupService.ts   # Exportar/Importar JSON
├── store/         # Estado global (Zustand)
│   └── useAppStore.ts
├── utils/         # Lógica pura
│   ├── calculations.ts    # Fórmulas financeiras
│   └── formatters.ts      # Formatação de moeda, data, %
├── components/
│   ├── common/    # Componentes reutilizáveis (Button, Card, Modal, etc.)
│   ├── dashboard/ # Cards de sumário do Dashboard
│   ├── charts/    # Gráficos Recharts
│   ├── forms/     # Formulários de conta e atualização de saldo
│   └── layout/    # Sidebar, MobileNav, AppLayout
└── pages/         # Uma página por rota
    ├── DashboardPage.tsx
    ├── AccountsPage.tsx
    ├── SettingsPage.tsx
    └── BackupPage.tsx
```

---

## Decisões arquiteturais

### Camada de serviços como ponto único de acesso a dados

Toda leitura e escrita de dados passa pelos arquivos em `src/services/`. Hoje eles usam `localStorage`. Quando o backend em Spring Boot existir, **apenas estes arquivos mudam** — os componentes e o store continuam idênticos.

Equivalente ao padrão Repository do Spring: a UI não sabe (e não precisa saber) onde os dados estão armazenados.

### Zustand como estado de sessão

O store (`useAppStore.ts`) centraliza toda lógica de mutação de estado, equivalente a um `@Service` no Spring Boot. Os componentes chamam métodos do store, nunca manipulam dados diretamente.

Zustand foi escolhido sobre Redux por ser mais simples: sem actions, reducers, dispatch — apenas um objeto com estado e funções.

### Tipos calculados vs. tipos persistidos

`Account` é o que persiste no localStorage — apenas os dados brutos.
`AccountWithMetrics` é computado na hora do render (taxas, rendimentos, status de atualização).

Isso evita dados derivados desatualizados e facilita o recálculo automático quando o CDI muda.

### Filtros globais no store

Os filtros (busca, titular, instituição, tipo) ficam no store Zustand. Assim, Dashboard e página de Contas compartilham os mesmos filtros — todos os indicadores e gráficos refletem a seleção atual.

### Histórico de saldo

Cada atualização de saldo gera um `BalanceHistoryEntry` persistido no localStorage. A estrutura está pronta para uma futura tela de histórico ou exportação.

---

## Fórmulas financeiras

```
Taxa anual  = CDI × (% do CDI / 100)
Taxa mensal = (1 + taxa anual)^(1/12) − 1
Rend. mensal = saldo × taxa mensal
Rend. anual  = saldo × taxa anual

Média ponderada CDI = Σ(saldo × % CDI) / patrimônio total
```

Toda lógica de cálculo fica em `src/utils/calculations.ts` — fácil de testar e encontrar.

---

## Indicador de atualização

| Status | Critério |
|---|---|
| 🟢 Atualizada | Até 30 dias |
| 🟡 Atenção | Entre 30 e 60 dias |
| 🔴 Desatualizada | Mais de 60 dias |

---

## Como adicionar uma nova funcionalidade

### Nova página

1. Criar `src/pages/MinhaNovaPage.tsx`
2. Adicionar a rota em `src/App.tsx`
3. Adicionar o item de navegação em `src/components/layout/Sidebar.tsx` e `MobileNav.tsx`

### Novo campo em Account

1. Adicionar o campo na interface `Account` em `src/types/index.ts`
2. Atualizar o formulário `src/components/forms/AccountForm.tsx`
3. Atualizar o card `src/components/common/AccountCard.tsx` se quiser exibir

### Nova métrica no Dashboard

1. Calcular em `src/utils/calculations.ts` (função `computeDashboardSummary`)
2. Adicionar o campo em `DashboardSummary` em `src/types/index.ts`
3. Exibir em `src/components/dashboard/DashboardSummary.tsx`

---

## Sugestões para a próxima versão

### Backend Spring Boot

```
Java 21 / Spring Boot / Maven / Spring Data JPA / PostgreSQL / Flyway / Docker Compose
```

A migração seria direta:

1. Criar controllers REST com os mesmos contratos que os serviços já expõem
2. Substituir `localStorage` por `fetch()` nos arquivos de `src/services/`
3. Adicionar estado de autenticação JWT no store Zustand
4. Nenhum componente de UI precisa mudar

### Funcionalidades futuras

- **Autenticação** — JWT com Spring Security
- **Multi-usuário** — separação de dados por usuário no banco
- **Sincronização em nuvem** — backend como fonte de verdade, substituindo localStorage
- **Open Finance** — integração via API do Banco Central para atualização automática de saldos
- **Notificações** — alertas de contas desatualizadas (e-mail ou push)
- **Metas financeiras** — projeções e acompanhamento de objetivos
- **Projeções de longo prazo** — simulação de patrimônio em N anos com aportes mensais
