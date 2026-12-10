-- Owner-approved policy: 30-day handling deadline, 12 calendar months for minimal completion receipts.
-- Never touches pending/partial erasures, financial documents, active users or their sessions.
create schema if not exists edumoney_internal;
revoke all on schema edumoney_internal from public,anon,authenticated;
create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;
create or replace function edumoney_internal.expire_deletion_receipts()
returns bigint language plpgsql security definer set search_path='' as $$
declare expired_ids uuid[]; removed bigint;
begin
 with expired as (
  delete from public.edumoney_account_deletion_requests
  where status='server_erased' and erasure_completed_at + interval '12 months' <= now()
  returning user_id
 ) select array_agg(user_id),count(*) into expired_ids,removed from expired;
 delete from public.edumoney_account_access a
 where a.status='deleted' and a.user_id=any(expired_ids)
 and not exists(select 1 from auth.users u where u.id=a.user_id);
 return removed;
end;
$$;
revoke all on function edumoney_internal.expire_deletion_receipts() from public,anon,authenticated;
grant execute on function edumoney_internal.expire_deletion_receipts() to postgres;
select cron.schedule('edumoney-expire-deletion-receipts','17 12 * * *',
 'select edumoney_internal.expire_deletion_receipts()');
comment on function edumoney_internal.expire_deletion_receipts() is
 'Daily minimal receipt cleanup after 12 calendar months; no financial content or incomplete requests are removed.';
