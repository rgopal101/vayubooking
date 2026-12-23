-- Read-only regression tests for the selected access fixes; no accounts or rows are changed.
DO $tests$
DECLARE
  caller uuid := '00000000-0000-4000-8000-000000000099';
  other_user uuid := '00000000-0000-4000-8000-000000000098';
  p record;
  allowed boolean;
  predicate text;
BEGIN
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = caller) THEN
    RAISE EXCEPTION 'The regression test caller must have no staff role';
  END IF;
  PERFORM set_config('request.jwt.claim.sub', caller::text, true);
  PERFORM set_config('request.jwt.claims', json_build_object('sub',caller,'role','authenticated')::text,true);

  FOR p IN SELECT * FROM pg_policies WHERE
    (schemaname='public' AND tablename IN ('profiles','role_permissions','enquiries','testimonials') AND cmd IN ('SELECT','UPDATE','DELETE','ALL')) OR
    (schemaname='storage' AND policyname IN ('Auth users can manage page assets','Authenticated users can update page images','Authenticated users can delete page images','Admins can update site assets','Admins can delete site assets'))
  LOOP
    predicate := p.qual;
    EXECUTE format('SELECT coalesce((%s),false) FROM (SELECT $1::uuid AS user_id, $2::text AS owner_id, $3::text AS bucket_id, $4::text AS role) sample',predicate)
      INTO allowed USING other_user,other_user::text,
        CASE WHEN p.policyname LIKE '%site assets' THEN 'site-assets' WHEN p.policyname LIKE '%page images' THEN 'page-images' ELSE 'page-assets' END,'admin';
    IF allowed THEN RAISE EXCEPTION 'Unprivileged access allowed by %',p.policyname; END IF;
  END LOOP;

  SELECT qual INTO predicate FROM pg_policies WHERE schemaname='public' AND tablename='profiles' AND policyname='Authenticated can view profiles';
  EXECUTE format('SELECT (%s) FROM (SELECT $1::uuid AS user_id) sample',predicate) INTO allowed USING caller;
  IF allowed IS DISTINCT FROM true THEN RAISE EXCEPTION 'Own profile must remain readable'; END IF;

  SELECT with_check INTO predicate FROM pg_policies WHERE schemaname='public' AND tablename='enquiries' AND cmd='INSERT';
  EXECUTE format('SELECT (%s) FROM (SELECT $1::text AS status, ''Test traveller''::text AS name, ''traveller@example.com''::text AS email) sample',predicate) INTO allowed USING 'new';
  IF allowed IS DISTINCT FROM true THEN RAISE EXCEPTION 'Valid public enquiries must remain accepted'; END IF;
  EXECUTE format('SELECT (%s) FROM (SELECT $1::text AS status, ''Test traveller''::text AS name, ''traveller@example.com''::text AS email) sample',predicate) INTO allowed USING 'closed';
  IF allowed IS DISTINCT FROM false THEN RAISE EXCEPTION 'Public callers must not choose a processed status'; END IF;

  -- Exercise actual RLS as a signed-in caller without staff permissions.
  EXECUTE 'SET LOCAL ROLE authenticated';
  IF EXISTS (SELECT 1 FROM public.profiles WHERE user_id <> caller) THEN RAISE EXCEPTION 'Other profiles leaked'; END IF;
  IF EXISTS (SELECT 1 FROM public.enquiries) THEN RAISE EXCEPTION 'Enquiries leaked'; END IF;
  IF EXISTS (SELECT 1 FROM public.testimonials) THEN RAISE EXCEPTION 'Testimonial contact records leaked'; END IF;
  IF EXISTS (SELECT 1 FROM public.role_permissions) THEN RAISE EXCEPTION 'Other role permissions leaked'; END IF;
  IF EXISTS (SELECT 1 FROM public.blogs WHERE status NOT IN ('published','active')) THEN RAISE EXCEPTION 'Draft blogs leaked'; END IF;
  IF EXISTS (SELECT 1 FROM public.pages WHERE status NOT IN ('published','active')) THEN RAISE EXCEPTION 'Draft pages leaked'; END IF;
  EXECUTE 'RESET ROLE';
  PERFORM set_config('request.jwt.claim.sub','',true);
  PERFORM set_config('request.jwt.claims','{}',true);
END;
$tests$;
