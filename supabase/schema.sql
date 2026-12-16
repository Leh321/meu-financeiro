-- Meu Financeiro: tabela de dados por usuário, com segurança em nível de linha (RLS).
-- Cole este script em Supabase > SQL Editor > Run.

create table if not exists public.user_data (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.user_data enable row level security;

create policy "ler os próprios dados" on public.user_data
  for select using (auth.uid() = user_id);
create policy "inserir os próprios dados" on public.user_data
  for insert with check (auth.uid() = user_id);
create policy "atualizar os próprios dados" on public.user_data
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "apagar os próprios dados" on public.user_data
  for delete using (auth.uid() = user_id);

-- Permite que cada pessoa exclua a própria conta (e, em cascata, seus dados).
create or replace function public.delete_my_account()
returns void language sql security definer set search_path = public, auth as $$
  delete from auth.users where id = auth.uid();
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
