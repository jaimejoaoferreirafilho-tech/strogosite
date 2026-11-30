create table public.maestro_merchants (
  id uuid primary key,
  unit_code text not null check (unit_code in ('JOI','JAR','CWB','FLN')),
  brand text not null check (brand in ('CASA DO ESTROGONOFE','PRIMO PARMA')),
  unique(unit_code, brand)
);
alter table public.maestro_merchants enable row level security;
revoke all on public.maestro_merchants from public, anon, authenticated;
grant select on public.maestro_merchants to authenticated;
create policy maestro_admin_read on public.maestro_merchants for select to authenticated
using (exists (select 1 from public.profiles p where p.id=(select auth.uid())
  and p.role='admin' and p.approved and p.archived_at is null));
