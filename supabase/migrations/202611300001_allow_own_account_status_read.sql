-- Grant only the columns required by the existing own-account RLS policy.
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relname='edumoney_account_access' AND c.relrowsecurity) THEN
  RAISE EXCEPTION 'Expected account access table with RLS enabled';
 END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='edumoney_account_access' AND policyname='edumoney_access_read_self' AND cmd='SELECT' AND qual='(( SELECT auth.uid() AS uid) = user_id)') THEN
  RAISE EXCEPTION 'Expected own-account SELECT policy';
 END IF;
END $$;
GRANT SELECT (user_id, status) ON TABLE public.edumoney_account_access TO authenticated;
