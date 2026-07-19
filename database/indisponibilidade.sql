-- Tabela de horários indisponíveis do barbeiro
create table if not exists horarios_indisponiveis (
  id uuid default uuid_generate_v4() primary key,
  barbeiro_id uuid references perfis_barbeiros(id) not null,
  data_inicio timestamp with time zone not null,
  data_fim timestamp with time zone not null,
  motivo text default '',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table horarios_indisponiveis enable row level security;

drop policy if exists "Autenticados podem ver indisponibilidade" on horarios_indisponiveis;
create policy "Autenticados podem ver indisponibilidade"
  on horarios_indisponiveis for select
  using ( auth.role() = 'authenticated' );

drop policy if exists "Autenticados podem gerenciar indisponibilidade" on horarios_indisponiveis;
create policy "Autenticados podem gerenciar indisponibilidade"
  on horarios_indisponiveis for all
  using ( auth.role() = 'authenticated' );
