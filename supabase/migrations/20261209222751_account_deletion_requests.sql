create table public.edumoney_account_deletion_requests (
 user_id uuid primary key,
 request_id uuid not null unique default gen_random_uuid(),
 status text not null default 'pending' check (status in ('pending','reviewing')),
 requested_at timestamptz not null default now(),
 reviewed_at timestamptz,
 reviewed_by uuid,
 constraint deletion_review_state check (
  (status='pending' and reviewed_at is null and reviewed_by is null) or
  (status='reviewing' and reviewed_at is not null and reviewed_by is not null)
 )
);
alter table public.edumoney_account_deletion_requests enable row level security;
revoke all on public.edumoney_account_deletion_requests from public, anon, authenticated;
grant select on public.edumoney_account_deletion_requests to authenticated;
grant all on public.edumoney_account_deletion_requests to service_role;
create policy deletion_request_read_own on public.edumoney_account_deletion_requests
 for select to authenticated using ((select auth.uid()) = user_id);
create index deletion_requests_requested_order on public.edumoney_account_deletion_requests(requested_at,request_id);
comment on table public.edumoney_account_deletion_requests is 'Minimal account deletion requests. Pending/reviewing only; never certifies erasure. Writes require the verified server function.';
