# 💈 Barbearia do Mineiro — Sistema de Gestão

Sistema completo para gestão de barbearia com dashboard, agendamentos, financeiro, painel TV e assistente virtual.

## 🚀 Tecnologias

- **React 19** + **Vite 6** — Frontend moderno e rápido
- **Tailwind CSS v4** — Estilização utilitária
- **Supabase** — Backend como serviço (PostgreSQL + Auth + REST API)
- **React Router v7** — Navegação SPA
- **Recharts** — Gráficos do Dashboard
- **Lucide React** — Ícones

## 📋 Funcionalidades

### ✅ Implementado
- **Autenticação** — Login com email/senha via Supabase Auth
- **Dashboard** — Faturamento do dia, agendamentos, novos clientes, gráfico de ocupação
- **Agendamentos** — Lista com filtros por status, chamar cliente para TV
- **Serviços** — CRUD completo de serviços com categorias
- **Financeiro** — Registro de entradas/saídas, resumo de receitas/despesas/lucro
- **Compromissos** — Agendamentos pessoais do barbeiro
- **Painel TV** — Exibição em tela cheia com fila de clientes e notificações em tempo real
- **Chat Virtual** — Assistente integrado (regras + BroadcastChannel)
- **Proteção de rotas** — Redireciona para login se não autenticado
- **Toast notifications** — Feedback visual substituindo `alert()`
- **Lazy loading** — Páginas carregadas sob demanda
- **Error Boundary** — Captura global de erros
- **Sidebar responsiva** — Adaptável para mobile

### 🚧 Futuro
- Exportar relatórios financeiros (CSV/PDF)
- Histórico e fidelidade de clientes
- Integração WhatsApp real
- Migração para TypeScript

## 🏗️ Estrutura do Projeto

```
barbearia-mineiro/
├── database/
│   ├── schema.sql              # Schema inicial do banco
│   └── reset_completo.sql       # Reset + setup + seed data
├── public/
│   └── Mineiro.png             # Logo da barbearia
├── src/
│   ├── components/             # Componentes reutilizáveis
│   │   ├── Layout.jsx          # Sidebar + header + conteúdo
│   │   ├── ProtectedRoute.jsx  # Guard de autenticação
│   │   ├── ErrorBoundary.jsx   # Captura de erros
│   │   ├── AIChatWidget.jsx    # Chat virtual
│   │   └── *.jsx               # Modais (agendamento, serviço, etc)
│   ├── contexts/
│   │   ├── AuthContext.jsx     # Contexto de autenticação
│   │   └── ToastContext.jsx    # Sistema de notificações
│   ├── lib/
│   │   ├── supabase.js         # Cliente Supabase
│   │   ├── fetchAPI.js         # Camada de dados via fetch()
│   │   └── hooks/              # Custom hooks CRUD
│   ├── pages/
│   │   ├── Login.jsx           # Tela de login
│   │   ├── Dashboard.jsx       # Home com indicadores
│   │   ├── Agendamentos.jsx    # Gerenciar agendamentos
│   │   ├── Servicos.jsx        # Catálogo de serviços
│   │   ├── Financeiro.jsx      # Fluxo de caixa
│   │   ├── Compromissos.jsx    # Compromissos pessoais
│   │   └── TVPanel.jsx         # Painel para TV da recepção
│   ├── App.jsx                 # Rotas e providers
│   ├── main.jsx                # Entry point
│   └── index.css               # Estilos globais + Tailwind
├── .env                        # Credenciais Supabase
├── index.html
├── package.json
├── vite.config.js
└── start_dev.ps1               # Script de inicialização
```

## ⚙️ Setup

### 1. Configurar Supabase

Crie um projeto em [supabase.com](https://supabase.com) e obtenha a **URL** e **Anon Key** em **Project Settings → API**.

### 2. Credenciais

Edite o arquivo `.env` na raiz do projeto:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima
```

### 3. Banco de Dados

Abra o **SQL Editor** do Supabase e execute:

1. Primeiro: `database/reset_completo.sql` (cria tabelas + dados de exemplo)
2. Crie um usuário admin em **Authentication → Users → Add User**

### 4. Iniciar

```bash
.\start_dev.ps1
```

Acesse `http://localhost:5173` e faça login.

## 🧑‍💻 Desenvolvimento

```bash
npm run dev      # Servidor de desenvolvimento
npm run build    # Build para produção
npm run preview  # Preview do build
npm run lint     # Verificar código
```

## 📄 Licença

Uso interno — Barbearia do Mineiro.
