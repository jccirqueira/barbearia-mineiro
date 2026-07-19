-- Migration: 001_conversas_whatsapp
-- Descrição: Tabela para armazenar estado das conversas do chatbot WhatsApp
-- Executar no SQL Editor do Supabase Dashboard

create table if not exists conversas_whatsapp (
  telefone text primary key,
  etapa text not null default 'inicio',
  dados jsonb default '{}'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table conversas_whatsapp enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where tablename = 'conversas_whatsapp'
    and policyname = 'edge_functions_gerenciam_conversas'
  ) then
    execute format(
      'create policy %I on conversas_whatsapp for all using (true)',
      'edge_functions_gerenciam_conversas'
    );
  end if;
end;
$$;
