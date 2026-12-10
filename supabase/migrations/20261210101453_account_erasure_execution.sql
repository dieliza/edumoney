-- Extend the existing request lifecycle; preserve rows, RLS and owner-only server writes.
alter table public.edumoney_account_deletion_requests
 add column erasure_completed_at timestamptz;
alter table public.edumoney_account_deletion_requests
 drop constraint edumoney_account_deletion_requests_status_check,
 drop constraint deletion_review_state;
alter table public.edumoney_account_deletion_requests
 add constraint edumoney_account_deletion_requests_status_check
 check (status in ('pending','reviewing','erasing','server_erased')),
 add constraint deletion_review_state check (
  (status='pending' and reviewed_at is null and reviewed_by is null and erasure_completed_at is null) or
  (status in ('reviewing','erasing') and reviewed_at is not null and reviewed_by is not null and erasure_completed_at is null) or
  (status='server_erased' and reviewed_at is not null and reviewed_by is not null and erasure_completed_at is not null)
 );
-- No additional write privileges. Existing table SELECT remains restricted by own-row RLS.
revoke select(erasure_completed_at) on public.edumoney_account_deletion_requests from authenticated;
comment on table public.edumoney_account_deletion_requests is
 'Owner-reviewed erasure lifecycle. server_erased covers Auth and account-linked server storage only, not local exports or unlinked backups. Minimal request/revocation identifiers retained; retention policy must be finalized.';
