
-- Restrict signature_forms SELECT/UPDATE/DELETE to admins only (PCI/PII protection)
DROP POLICY IF EXISTS "Authenticated users can view signature forms" ON public.signature_forms;
DROP POLICY IF EXISTS "Authenticated users can update signature forms" ON public.signature_forms;
DROP POLICY IF EXISTS "Authenticated users can delete signature forms" ON public.signature_forms;
DROP POLICY IF EXISTS "Public can verify by reference number" ON public.signature_forms;

CREATE POLICY "Admins can view signature forms"
  ON public.signature_forms FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update signature forms"
  ON public.signature_forms FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete signature forms"
  ON public.signature_forms FOR DELETE
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Public verification: SECURITY DEFINER RPC that returns ONLY non-sensitive fields
CREATE OR REPLACE FUNCTION public.verify_signature_by_reference(_ref text)
RETURNS TABLE (
  id uuid,
  name text,
  card_type text,
  card_number_last4 text,
  currency text,
  total_amount numeric,
  reference_number text,
  status text,
  signed_at timestamptz,
  created_at timestamptz,
  checksum text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id, name, card_type, card_number_last4, currency, total_amount,
         reference_number, status, signed_at, created_at, checksum
  FROM public.signature_forms
  WHERE reference_number = _ref
  LIMIT 1;
$$;

GRANT EXECUTE ON FUNCTION public.verify_signature_by_reference(text) TO anon, authenticated;
