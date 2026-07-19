-- =============================================
-- BARBEARIA DO MINEIRO - SETUP COMPLETO DO BANCO
-- Execute tudo de uma vez no SQL Editor
-- =============================================

-- 1. EXTENSÃO UUID
create extension if not exists "uuid-ossp";

-- =============================================
-- 2. CRIAÇÃO DAS TABELAS
-- =============================================

-- 2a. Perfis de Barbeiros
create table if not exists perfis_barbeiros (
  id uuid references auth.users not null primary key,
  nome text not null,
  especialidade text,
  foto_url text,
  comissao_percentual numeric default 50,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table perfis_barbeiros enable row level security;

drop policy if exists "Barbeiros podem ver todos os perfis" on perfis_barbeiros;
create policy "Barbeiros podem ver todos os perfis"
  on perfis_barbeiros for select
  using ( auth.role() = 'authenticated' );

-- 2b. Clientes
create table if not exists clientes (
  id uuid default uuid_generate_v4() primary key,
  nome text not null,
  telefone_whatsapp text not null unique,
  pontos_fidelidade integer default 0,
  ultima_visita timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table clientes enable row level security;

drop policy if exists "Autenticados podem ver e editar clientes" on clientes;
create policy "Autenticados podem ver e editar clientes"
  on clientes for all
  using ( auth.role() = 'authenticated' );

-- 2c. Serviços (com categoria)
create table if not exists servicos (
  id uuid default uuid_generate_v4() primary key,
  nome text not null,
  preco numeric not null,
  duracao_minutos integer not null,
  categoria text default 'Cabelo',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table servicos enable row level security;

drop policy if exists "Serviços visíveis publicamente" on servicos;
create policy "Serviços visíveis publicamente"
  on servicos for select
  using ( true );

drop policy if exists "Apenas admin modifica serviços" on servicos;
create policy "Apenas admin modifica serviços"
  on servicos for all
  using ( auth.role() = 'authenticated' );

-- 2d. Agendamentos
do $$ begin
  create type status_agendamento as enum ('pendente', 'confirmado', 'cancelado', 'concluido');
exception
  when duplicate_object then null;
end $$;

create table if not exists agendamentos (
  id uuid default uuid_generate_v4() primary key,
  cliente_id uuid references clientes(id) not null,
  barbeiro_id uuid references perfis_barbeiros(id) not null,
  servico_id uuid references servicos(id) not null,
  data_hora timestamp with time zone not null,
  status status_agendamento default 'pendente',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table agendamentos enable row level security;

drop policy if exists "Barbeiros veem seus agendamentos" on agendamentos;
create policy "Barbeiros veem todos agendamentos"
  on agendamentos for select
  using ( auth.role() = 'authenticated' );

drop policy if exists "Barbeiros podem criar/editar agendamentos" on agendamentos;
create policy "Barbeiros podem gerenciar agendamentos"
  on agendamentos for all
  using ( auth.role() = 'authenticated' );

-- 2e. Financeiro
do $$ begin
  create type tipo_financeiro as enum ('entrada', 'saida');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type categoria_financeiro as enum ('servico', 'produto', 'aluguel', 'luz', 'outros');
exception
  when duplicate_object then null;
end $$;

create table if not exists financeiro (
  id uuid default uuid_generate_v4() primary key,
  tipo tipo_financeiro not null,
  valor numeric not null,
  descricao text,
  categoria categoria_financeiro default 'servico',
  data_lancamento timestamp with time zone default timezone('utc'::text, now()) not null,
  barbeiro_id uuid references perfis_barbeiros(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table financeiro enable row level security;

drop policy if exists "Apenas admin vê financeiro completo" on financeiro;
create policy "Autenticados podem gerenciar financeiro"
  on financeiro for all
  using ( auth.role() = 'authenticated' );

-- 2f. Trigger: atualizar última visita do cliente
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

drop trigger if exists on_agendamento_concluido on agendamentos;
create trigger on_agendamento_concluido
  after update on agendamentos
  for each row execute procedure atualizar_ultima_visita();

-- 2g. Compromissos Particulares
do $$ begin
  create type tipo_compromisso as enum ('medico', 'banco', 'pessoal', 'outros');
exception
  when duplicate_object then null;
end $$;

create table if not exists compromissos_particulares (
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

drop policy if exists "Barbeiros veem seus compromissos e TV (publico)" on compromissos_particulares;
create policy "Compromissos visíveis para autenticados"
  on compromissos_particulares for select
  using ( auth.role() = 'authenticated' );

drop policy if exists "Barbeiros gerenciam seus compromissos" on compromissos_particulares;
create policy "Autenticados gerenciam compromissos"
  on compromissos_particulares for all
  using ( auth.role() = 'authenticated' );

-- =============================================
-- 3. DADOS INICIAIS (SEED)
-- =============================================

-- 3a. Perfil do Fabiano (usuário já criado)
insert into perfis_barbeiros (id, nome, especialidade, comissao_percentual)
values ('208ae250-33cf-4eb0-ac73-49ca106852b9', 'Fabiano', 'Barbeiro Master', 50)
on conflict (id) do nothing;

-- 3b. Serviços
insert into servicos (nome, preco, duracao_minutos, categoria) values
('Corte Masculino', 35.00, 30, 'Cabelo'),
('Barba Modelada', 30.00, 30, 'Barba'),
('Corte + Barba', 60.00, 60, 'Combo'),
('Pezinho / Acabamento', 15.00, 15, 'Cabelo'),
('Sobrancelha', 10.00, 10, 'Face'),
('Barboterapia', 45.00, 45, 'Barba'),
('Corte Degradê', 40.00, 40, 'Cabelo'),
('Hidratação', 25.00, 20, 'Cabelo')
on conflict do nothing;

-- 3c. Clientes de exemplo
insert into clientes (nome, telefone_whatsapp, pontos_fidelidade) values
('Carlos Silva', '31988887777', 5),
('João Paulo', '31988886666', 2),
('Pedro Henrique', '31988885555', 8),
('Lucas Mendes', '31988884444', 1),
('Matheus Costa', '31988883333', 3)
on conflict (telefone_whatsapp) do nothing;

-- 3d. Agendamentos para hoje (usando horários próximos)
insert into agendamentos (cliente_id, barbeiro_id, servico_id, data_hora, status)
select
  c.id,
  '208ae250-33cf-4eb0-ac73-49ca106852b9',
  s.id,
  timezone('America/Sao_Paulo', now()::date + interval '14:00'),
  'confirmado'
from clientes c, servicos s
where c.nome = 'Carlos Silva' and s.nome = 'Corte + Barba'
union all
select
  c.id,
  '208ae250-33cf-4eb0-ac73-49ca106852b9',
  s.id,
  timezone('America/Sao_Paulo', now()::date + interval '14:45'),
  'pendente'
from clientes c, servicos s
where c.nome = 'João Paulo' and s.nome = 'Corte Degradê'
union all
select
  c.id,
  '208ae250-33cf-4eb0-ac73-49ca106852b9',
  s.id,
  timezone('America/Sao_Paulo', now()::date + interval '15:30'),
  'confirmado'
from clientes c, servicos s
where c.nome = 'Pedro Henrique' and s.nome = 'Barboterapia'
union all
select
  c.id,
  '208ae250-33cf-4eb0-ac73-49ca106852b9',
  s.id,
  timezone('America/Sao_Paulo', now()::date + interval '16:15'),
  'confirmado'
from clientes c, servicos s
where c.nome = 'Lucas Mendes' and s.nome = 'Corte Masculino'
union all
select
  c.id,
  '208ae250-33cf-4eb0-ac73-49ca106852b9',
  s.id,
  timezone('America/Sao_Paulo', now()::date + interval '10:30'),
  'pendente'
from clientes c, servicos s
where c.nome = 'Matheus Costa' and s.nome = 'Corte Masculino';

-- 3e. Financeiro (entradas e saídas do mês)
insert into financeiro (tipo, valor, descricao, categoria, data_lancamento) values
('entrada', 60.00, 'Corte + Barba - Carlos Silva', 'servico', timezone('America/Sao_Paulo', now() - interval '2 hours')),
('entrada', 35.00, 'Corte Masculino - Ana', 'servico', timezone('America/Sao_Paulo', now() - interval '1 day')),
('entrada', 45.00, 'Barboterapia - Pedro', 'servico', timezone('America/Sao_Paulo', now() - interval '1 day')),
('saida', 150.00, 'Compra de Pomadas e Produtos', 'produto', timezone('America/Sao_Paulo', now() - interval '3 days')),
('saida', 280.00, 'Conta de Luz', 'luz', timezone('America/Sao_Paulo', now() - interval '5 days')),
('entrada', 60.00, 'Corte + Barba - João', 'servico', timezone('America/Sao_Paulo', now() - interval '4 days')),
('entrada', 40.00, 'Corte Degradê - Lucas', 'servico', timezone('America/Sao_Paulo', now() - interval '6 days')),
('saida', 800.00, 'Aluguel do Espaço', 'aluguel', timezone('America/Sao_Paulo', now() - interval '10 days')),
('entrada', 35.00, 'Corte - Marcos', 'servico', timezone('America/Sao_Paulo', now() - interval '7 days')),
('entrada', 30.00, 'Barba - Rafael', 'servico', timezone('America/Sao_Paulo', now() - interval '8 days'));

-- =============================================
-- 4. VERIFICAÇÃO
-- =============================================
select '✅ Setup completo!' as resultado;
select count(*) || ' barbeiros' as qtd from perfis_barbeiros;
select count(*) || ' serviços' as qtd from servicos;
select count(*) || ' clientes' as qtd from clientes;
select count(*) || ' agendamentos' as qtd from agendamentos;
select count(*) || ' lançamentos financeiros' as qtd from financeiro;
