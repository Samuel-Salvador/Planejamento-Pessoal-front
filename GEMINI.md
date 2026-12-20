# 🧠 GEMINI.md - Planejamento Pessoal (Front-end)

Este documento fornece uma visão técnica e arquitetural detalhada do front-end do projeto **Planejamento Pessoal**, desenvolvido como uma **Single Page Application (SPA)** moderna, performática e modular.

---

## 📌 Visão Geral do Projeto

O front-end do **Planejamento Pessoal** é uma aplicação web para gestão de finanças pessoais que permite controlar transações mensais, acompanhar faturas de cartão de crédito e despesas à vista (Débito e Pix), visualizar a distribuição de despesas por categoria através de gráficos dinâmicos, e gerenciar salários e metas em grupos personalizados.

- **Repositório**: `Planejamento-Pessoal-front`
- **Hospedagem em Produção**: [Vercel](https://planejamento-pessoal.vercel.app)
- **API Backend Consumida**: [Heroku API](https://plan-pessoal-93978f82c0a7.herokuapp.com/) (Spring Boot)

---

## 🛠️ Stack Tecnológica & Decisões Arquiteturais

| Tecnologia | Finalidade | Justificativa / Conceito |
|---|---|---|
| **Vite 5** | Ferramenta de Build & Dev Server | Oferece Hot Module Replacement (HMR) ultrarrápido baseado em ES Modules nativos no navegador. |
| **React 18** | Biblioteca UI | Arquitetura declarativa baseada em componentes reativos, hooks customizados e renderização eficiente. |
| **TypeScript 5** | Linguagem | Tipagem estática rigorosa para entidades de negócio (`User`, `Transaction`), reduzindo bugs em tempo de desenvolvimento. |
| **Tailwind CSS 3** | Estilização Utilitária | Design system responsivo, consistente e com tema escuro (Dark Theme), sem CSS global inflado. |
| **Lucide React** | Iconografia | Ícones vetoriais SVG leves, customizáveis e acessíveis. |
| **TanStack Query v5** | Gerenciamento de Estado de Servidor | Gerencia cache assíncrono, invalidações automáticas de dados após mutações (`useMutation`) e estados de carregamento. |
| **Axios** | Cliente HTTP | Instância centralizada com interceptors para envio automático do cabeçalho `Authorization: Bearer <token>`. |
| **React Hook Form + Zod** | Formulários & Validação | Formulários não controlados de alta performance integrados com esquemas de validação declarativos e fortemente tipados. |
| **Recharts** | Visualização de Dados | Gráficos declarativos em SVG vetorial adaptados para o ecossistema React. |
| **Sonner** | Feedback Visual (Toasts) | Notificações flutuantes modernas que substituem diálogos nativos `alert()`. |

---

## 📁 Estrutura de Diretórios

```text
Planejamento-Pessoal-front/
├── legacy/                   # Arquivos originais em Vanilla JS/HTML/CSS (preservados para histórico)
├── public/                   # Favicon e ativos estáticos públicos
├── src/
│   ├── assets/               # Imagens e marcas (Logo.png)
│   ├── components/           # Componentes reutilizáveis
│   │   ├── charts/           # Gráfico Donut de categorias (CategoryDonutChart.tsx)
│   │   ├── common/           # Componentes base (Button, Input, Select, Modal, Badge, CategoryBadge, Card)
│   │   ├── layout/           # Cabeçalho, saldo responsivo e menu do usuário (Header.tsx)
│   │   ├── settings/         # Modal de configurações com abas: Dados, Grupos, Apelidos, Excluir Conta (SettingsModal.tsx)
│   │   └── transactions/     # TransactionTable, AddTransactionModal, EditTransactionModal, DeleteTransactionModal, ImportCsvModal, MonthNavigator, GroupSelector, TotalsSummary
│   ├── context/              # Provedores de contexto global (AuthContext.tsx)
│   ├── hooks/                # Hooks TanStack Query (useTransactions.ts, useUserActions.ts, useCompanyAliases.ts)
│   ├── pages/                # Telas da aplicação (Login.tsx, Register.tsx, Dashboard.tsx)
│   ├── routes/               # Configuração do React Router (AppRoutes.tsx, ProtectedRoute.tsx)
│   ├── services/             # Instância configurada do Axios (api.ts)
│   ├── types/                # Interfaces TypeScript de domínio (index.ts)
│   ├── utils/                # Formatadores, decodificador JWT (index.ts) e parser/aliases CSV (csvParser.ts)
│   ├── App.tsx               # Montagem de provedores globais (QueryClient, AuthProvider, Toaster)
│   ├── main.tsx              # Ponto de entrada React com StrictMode
│   ├── index.css             # Diretivas do Tailwind CSS e estilos base
│   └── vite-env.d.ts         # Tipagem de variáveis de ambiente do Vite
├── .env                      # Variáveis de ambiente locais
├── .env.example              # Exemplo de configuração de variáveis
├── package.json              # Dependências e scripts npm
├── postcss.config.js         # Configuração PostCSS para Tailwind
├── tailwind.config.js        # Configuração de temas e cores do Tailwind
├── tsconfig.json             # Configuração do compilador TypeScript
├── vercel.json               # Regras de reescrita para SPA Routing na Vercel
└── vite.config.ts            # Configuração do Vite com Proxy reverso
```

---

## 🔐 Autenticação & Sessão

1. **Decodificação de JWT no Cliente**:
   - O token JWT recebido no endpoint `POST /login` contém a claim customizada `id` (ID do usuário no banco).
   - O helper `decodeJWT()` extrai o payload Base64 para sincronizar a sessão.
2. **Persistência**:
   - Marcando "Lembrar de mim", as credenciais/tokens são salvas em `localStorage`.
   - Sem marcar, os dados ficam em `sessionStorage` e expiram ao fechar a aba.
3. **Interceptors do Axios**:
   - Anexam automaticamente `Authorization: Bearer <token>` em todas as requisições autenticadas.
   - Em caso de 401/403 em rotas protegidas, limpam a sessão e redirecionam para `/login`.
4. **Proteção de Rotas**:
   - `ProtectedRoute.tsx`: Redireciona usuários deslogados para `/login`.
   - `PublicOnlyRoute.tsx`: Redireciona usuários logados para o Dashboard `/`.

---

## 💼 Regras de Negócio e Funcionalidades

### 1. Gestão de Transações
- **Mês Padrão (`Dashboard.tsx`)**: calcula o mês inicial respeitando o `invoiceClosingDate` do usuário (recua 1 mês apenas quando `dia_atual < invoiceClosingDate`), alinhado ao ciclo do backend.
- **Listagem Mensal**: `GET /transactions/:userId/:month/:year` respeitando o dia de fechamento da fatura do usuário.
- **Filtro por Grupos**: `GET /transactions/:userId/:group` para isolar gastos de eventos (ex: "Viagem", "Reforma").
- **Campos de Transação**:
  - **`description` (Descrição):** obrigatória.
  - **`company` (Empresa):** opcional (exibida como `—` quando vazia).
- **Criação, Edição e Exclusão**:
  - `POST /transactions`, `PUT /transactions/:id` (`EditTransactionModal.tsx` edita descrição, empresa e categoria) e `DELETE /transactions/:id`.
  - **Não** há alteração automática de `balance` ao criar, importar ou excluir transações.
- **Importação de Fatura CSV (Nubank)** (`ImportCsvModal.tsx` + `csvParser.ts`):
  - O `title` do CSV preenche **`company`** (removendo sufixo `- Parcela X/Y`), enquanto **`description`** inicia vazia e editável (fallback `'Sem descrição'` ao salvar).
  - Resolve automaticamente **apelidos de empresas** (match exato **case-insensitive** após `trim`), preenchendo **`company`** e **`category`** (quando o apelido tem `defaultCategory`) e exibindo badge `Apelido` com tooltip do nome original.
  - Oferece botão **"Salvar apelido"** por linha editada e **"Salvar apelidos (N)"** em lote na própria tela de importação (salvando também a categoria quando diferente de `'Sem categoria'`).
  - Envia o lote em `POST /transactions/batch` após limpeza segura via `DELETE /transactions/:userId/:month/:year/replace?creditOnly=true`.

### 2. Painel de Totais, Gráfico e Responsividade
- **Total Fatura & Total Débitos (`TotalsSummary.tsx`)**: cards centralizados (`max-w-3xl mx-auto`) com somatório de `Crédito` e `Débito + Pix`.
- **Gráfico Donut de Categorias**: agrupa dinamicamente despesas por categoria com legenda em HTML `flex-wrap`.
- **Layout Responsivo sem Scroll Horizontal**:
  - Container principal ampliado para `max-w-[1600px]` com grid `xl:grid-cols-[minmax(0,1fr)_320px] 2xl:grid-cols-[minmax(0,1fr)_360px]`.
  - **Desktop (`≥ 1024px`):** tabela compacta de 8 colunas sem scroll horizontal (header sem contador de transações, ordenação por Descrição, Empresa, Data, Categoria e Preço).
  - **Mobile e Tablet (`< 1024px`):** cards responsivos (1 coluna no celular, 2 em `md`).

### 3. Saldo no Cabeçalho
- **Desktop/Tablet (`≥ 640px`):** widget de **Saldo** exibido na barra do `Header.tsx` com alternador para ocultar (`•••••••••`) ou exibir o valor.
- **Celular (`< 640px`):** o **Saldo** fica dentro do dropdown menu do usuário para evitar sobreposição com o título **"Planejamento Pessoal"**.
- Os antigos botões **`+Salário`** e **`-Fatura`** e toda a lógica automática de soma/subtração do `balance` foram removidos; o saldo é mantido e editado manualmente em Configurações.

### 4. Modal de Configurações (`maxWidth="3xl"`)
- **Aba Dados**: exibição do perfil e edição manual de Salário, Saldo e Dia de Fechamento da Fatura (1 a 28, com sincronização via `useEffect` e texto explicativo do ciclo).
- **Aba Grupos**: cadastro e exclusão de grupos de gastos (com proteção para não remover "Dia a dia").
- **Aba Apelidos**: CRUD completo (criar, editar inline e remover) dos apelidos de empresas (`rawName → displayName`).
- **Aba Excluir Conta**: confirmação e chamada a `DELETE /users/:userId`.

---

## 🌐 Configuração de Ambientes e CORS

- **Desenvolvimento Local (`npm run dev`)**:
  - Os ambientes de dev e prod são **completamente separados**.
  - Em dev, `api.ts` usa `baseURL = '/api/'` e o proxy do `vite.config.ts` encaminha `/api/*` exclusivamente para o backend local em **`http://localhost:3030`** (sem falsificação de header `Origin`).
- **Produção na Vercel**:
  - Comunicação direta com a API do Heroku via `VITE_API_URL` (autorizada em `app.cors.allowed-origins` no backend).
  - Arquivo `vercel.json` garante que qualquer recarregamento em rotas como `/login` seja direcionado ao `index.html`.

---

## 🚀 Como Rodar o Projeto

```powershell
# 1. Instalar dependências
npm install

# 2. Iniciar servidor de desenvolvimento (porta 3000)
npm run dev

# 3. Gerar build de produção
npm run build

# 4. Pré-visualizar build local
npm run preview
```
