-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ROLES (Supabase handles this, but good for reference)
-- authenticated: logged in users (barbers/admin)
-- anon: public access (for TV panel maybe, or secured via edge function)

-- 1. Tabela de Barbeiros (Perfis)
create table perfis_barbeiros (
  id uuid references auth.users not null primary key,
  nome text not null,
  especialidade text,
  foto_url text,
  comissao_percentual numeric default 50, -- Ex: 50%
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table perfis_barbeiros enable row level security;

create policy "Barbeiros podem ver todos os perfis"
  on perfis_barbeiros for select
  using ( auth.role() = 'authenticated' );

-- 2. Tabela de Clientes
create table clientes (
  id uuid default uuid_generate_v4() primary key,
  nome text not null,
  telefone_whatsapp text not null unique,
  pontos_fidelidade integer default 0,
  ultima_visita timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table clientes enable row level security;

create policy "Autenticados podem ver e editar clientes"
  on clientes for all
  using ( auth.role() = 'authenticated' );

-- 3. Tabela de Serviços
create table servicos (
  id uuid default uuid_generate_v4() primary key,
  nome text not null, -- Corte, Barba, Combo
  preco numeric not null,
  duracao_minutos integer not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table servicos enable row level security;

create policy "Serviços visíveis publicamente"
  on servicos for select
  using ( true );

create policy "Apenas admin modifica serviços"
  on servicos for all
  using ( auth.role() = 'authenticated' ); -- Simplificado, idealmente checar role de admin

-- 4. Tabela de Agendamentos
create type status_agendamento as enum ('pendente', 'confirmado', 'cancelado', 'concluido');

create table agendamentos (
  id uuid default uuid_generate_v4() primary key,
  cliente_id uuid references clientes(id) not null,
  barbeiro_id uuid references perfis_barbeiros(id) not null,
  servico_id uuid references servicos(id) not null,
  data_hora timestamp with time zone not null,
  status status_agendamento default 'pendente',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table agendamentos enable row level security;

create policy "Barbeiros veem seus agendamentos"
  on agendamentos for select
  using ( auth.uid() = barbeiro_id );

create policy "Barbeiros podem criar/editar agendamentos"
  on agendamentos for all
  using ( auth.uid() = barbeiro_id );

-- 5. Tabela Financeiro
create type tipo_financeiro as enum ('entrada', 'saida');
create type categoria_financeiro as enum ('servico', 'produto', 'aluguel', 'luz', 'outros');

create table financeiro (
  id uuid default uuid_generate_v4() primary key,
  tipo tipo_financeiro not null,
  valor numeric not null,
  descricao text,
  categoria categoria_financeiro default 'servico',
  data_lancamento timestamp with time zone default timezone('utc'::text, now()) not null,
  barbeiro_id uuid references perfis_barbeiros(id), -- Opcional, se for comissão de algm
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table financeiro enable row level security;

create policy "Apenas admin vê financeiro completo"
   on financeiro for all
   using ( auth.role() = 'authenticated' ); -- Ajustar para admin depois

-- Trigger para atualizar última visita do cliente ao concluir agendamento
create or replace function atualizar_ultima_visita()
returns trigger as $$
begin
  if new.status = 'concluido' and old.status != 'concluido' then
    update clientes
    set ultima_visita = now(),
        pontos_fidelidade = pontos_fidelidade + 1
    where id = new.cliente_id;
  end if;
  return new;
end;
$$ language plpgsql security definer;

create trigger on_agendamento_concluido
  after update on agendamentos
  for each row execute procedure atualizar_ultima_visita();

-- 6. Tabela de Compromissos Particulares
create type tipo_compromisso as enum ('medico', 'banco', 'pessoal', 'outros');

create table compromissos_particulares (
  id uuid default uuid_generate_v4() primary key,
  barbeiro_id uuid references perfis_barbeiros(id) not null,
  titulo text not null,
  tipo tipo_compromisso default 'pessoal',
  data_inicio timestamp with time zone not null,
  data_fim timestamp with time zone not null,
  notificar_tv boolean default false,
  notificar_whatsapp boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table compromissos_particulares enable row level security;

create policy "Barbeiros veem seus compromissos e TV (publico)"
  on compromissos_particulares for select
  using ( true ); -- Aberto para TV ler, ou restringir se necessário

create policy "Barbeiros gerenciam seus compromissos"
   on compromissos_particulares for all
   using ( auth.uid() = barbeiro_id );

-- 7. Tabela de Conversas WhatsApp (para chatbot)
create table conversas_whatsapp (
  telefone text primary key,
  etapa text not null default 'inicio',
  dados jsonb default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table conversas_whatsapp enable row level security;

create policy "Edge functions gerenciam conversas"
  on conversas_whatsapp for all
  using ( true ); -- Acesso via service_role_key apenas

