-- Remove the original one-day restriction without changing credentials or ownership.
do $migration$
declare
 definition text := pg_get_functiondef('vili_internal.dispatch_opava_push()'::regprocedure);
begin
 if position('2026-11-21' in definition)>0 then
   execute replace(definition, $guard$if (now() at time zone 'Europe/Prague')::date <> date '2026-11-21' then return; end if;$guard$, '');
   if position('2026-11-21' in pg_get_functiondef('vili_internal.dispatch_opava_push()'::regprocedure))>0 then
     raise exception 'Unexpected dispatcher guard';
   end if;
 end if;
end $migration$;
alter table public.photos add column if not exists push_claimed_at timestamptz;
-- Reuse the installed authenticated dispatcher for the diary's current races.
select cron.alter_job(
  jobid,
  schedule := '*/2 * * * *',
  command := $job$
    select vili_internal.dispatch_opava_push()
    where exists (
      select 1 from public.events
      where date between (now() at time zone 'Europe/Bratislava')::date - 1
                     and (now() at time zone 'Europe/Bratislava')::date + 7
    ) or exists (
      select 1 from public.photos where push_claimed_at is null
      and created_at >= greatest(now()-interval '24 hours',timestamptz '2026-12-12 09:00:00+00')
    );
  $job$
)
from cron.job
where jobname = 'vili-opava-push-after-update';
