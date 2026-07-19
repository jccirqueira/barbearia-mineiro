-- =============================================
-- BARBEARIA DO MINEIRO - RESET + SETUP COMPLETO
-- =============================================

-- 1. DROPAR TUDO (ordem inversa das dependências)
drop table if exists compromissos_particulares cascade;
drop table if exists financeiro cascade;
drop table if exists agendamentos cascade;
drop table if exists servicos cascade;
drop table if exists clientes cascade;
drop table if exists perfis_barbeiros cascade;

drop type if exists status_agendamento cascade;
drop type if exists tipo_financeiro cascade;
drop type if exists categoria_financeiro cascade;
drop type if exists tipo_compromisso cascade;

drop function if exists atualizar_ultima_visita cascade;

-- 2. EXTENSÃO
create extension if not exists "uuid-ossp";

-- 3. PERFIS BARBEIROS
create table perfis_barbeiros (
  id uuid references auth.users not null primary key,
  nome text not null,
  especialidade text,
  foto_url text,
  comissao_percentual numeric default 50,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
alter table perfis_barbeiros enable row level security;
create policy "Autenticados podem ver perfis"
  on perfis_barbeiros for select
  using ( auth.role() = 'authenticated' );

-- 4. CLIENTES
create table clientes (
  id uuid default uuid_generate_v4() primary key,
  nome text not null,
  telefone_whatsapp text not null unique,
  pontos_fidelidade integer default 0,
  ultima_visita timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
alter table clientes enable row level security;
create policy "Autenticados podem gerenciar clientes"
  on clientes for all
  using ( auth.role() = 'authenticated' );

-- 5. SERVIÇOS (já com coluna categoria)
create table servicos (
  id uuid default uuid_generate_v4() primary key,
  nome text not null,
  preco numeric not null,
  duracao_minutos integer not null,
  categoria text default 'Cabelo',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
alter table servicos enable row level security;
create policy "Serviços visíveis publicamente"
  on servicos for select
  using ( true );
create policy "Autenticados podem modificar serviços"
  on servicos for all
  using ( auth.role() = 'authenticated' );

-- 6. AGENDAMENTOS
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
create policy "Autenticados podem ver agendamentos"
  on agendamentos for select
  using ( auth.role() = 'authenticated' );
create policy "Autenticados podem gerenciar agendamentos"
  on agendamentos for all
  using ( auth.role() = 'authenticated' );

-- 7. FINANCEIRO
create type tipo_financeiro as enum ('entrada', 'saida');
create type categoria_financeiro as enum ('servico', 'produto', 'aluguel', 'luz', 'outros');
create table financeiro (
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
create policy "Autenticados podem gerenciar financeiro"
  on financeiro for all
  using ( auth.role() = 'authenticated' );

-- 8. TRIGGER ÚLTIMA VISITA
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

-- 9. COMPROMISSOS PARTICULARES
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
create policy "Autenticados podem ver compromissos"
  on compromissos_particulares for select
  using ( auth.role() = 'authenticated' );
create policy "Autenticados podem gerenciar compromissos"
  on compromissos_particulares for all
  using ( auth.role() = 'authenticated' );

-- =============================================
-- SEED DATA
-- =============================================

-- Perfil Fabiano
insert into perfis_barbeiros (id, nome, especialidade, comissao_percentual)
values ('208ae250-33cf-4eb0-ac73-49ca106852b9', 'Fabiano', 'Barbeiro Master', 50)
on conflict (id) do nothing;

-- Serviços
insert into servicos (nome, preco, duracao_minutos, categoria) values
('Corte Masculino', 35.00, 30, 'Cabelo'),
('Barba Modelada', 30.00, 30, 'Barba'),
('Corte + Barba', 60.00, 60, 'Combo'),
('Pezinho / Acabamento', 15.00, 15, 'Cabelo'),
('Sobrancelha', 10.00, 10, 'Face'),
('Barboterapia', 45.00, 45, 'Barba'),
('Corte Degradê', 40.00, 40, 'Cabelo'),
('Hidratação', 25.00, 20, 'Cabelo');

-- Clientes
insert into clientes (nome, telefone_whatsapp, pontos_fidelidade) values
('Carlos Silva', '31988887777', 5),
('João Paulo', '31988886666', 2),
('Pedro Henrique', '31988885555', 8),
('Lucas Mendes', '31988884444', 1),
('Matheus Costa', '31988883333', 3);

-- Agendamentos hoje
insert into agendamentos (cliente_id, barbeiro_id, servico_id, data_hora, status)
select c.id, '208ae250-33cf-4eb0-ac73-49ca106852b9', s.id,
  timezone('America/Sao_Paulo', now()::date + interval '14:00'), 'confirmado'
from clientes c, servicos s
where c.nome = 'Carlos Silva' and s.nome = 'Corte + Barba';

insert into agendamentos (cliente_id, barbeiro_id, servico_id, data_hora, status)
select c.id, '208ae250-33cf-4eb0-ac73-49ca106852b9', s.id,
  timezone('America/Sao_Paulo', now()::date + interval '14:45'), 'pendente'
from clientes c, servicos s
where c.nome = 'João Paulo' and s.nome = 'Corte Degradê';

insert into agendamentos (cliente_id, barbeiro_id, servico_id, data_hora, status)
select c.id, '208ae250-33cf-4eb0-ac73-49ca106852b9', s.id,
  timezone('America/Sao_Paulo', now()::date + interval '15:30'), 'confirmado'
from clientes c, servicos s
where c.nome = 'Pedro Henrique' and s.nome = 'Barboterapia';

insert into agendamentos (cliente_id, barbeiro_id, servico_id, data_hora, status)
select c.id, '208ae250-33cf-4eb0-ac73-49ca106852b9', s.id,
  timezone('America/Sao_Paulo', now()::date + interval '16:15'), 'confirmado'
from clientes c, servicos s
where c.nome = 'Lucas Mendes' and s.nome = 'Corte Masculino';

insert into agendamentos (cliente_id, barbeiro_id, servico_id, data_hora, status)
select c.id, '208ae250-33cf-4eb0-ac73-49ca106852b9', s.id,
  timezone('America/Sao_Paulo', now()::date + interval '10:30'), 'pendente'
from clientes c, servicos s
where c.nome = 'Matheus Costa' and s.nome = 'Corte Masculino';

-- Financeiro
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

-- Verificação
select '✅ Setup completo!' as resultado;
