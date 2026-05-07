
CREATE TABLE public.footer_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section text NOT NULL DEFAULT 'popular_flights',
  title text NOT NULL,
  url text NOT NULL DEFAULT '#',
  type text NOT NULL DEFAULT 'custom',
  source_id uuid,
  status text NOT NULL DEFAULT 'active',
  sort_order integer NOT NULL DEFAULT 0,
  column_group integer,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.footer_links ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active footer links"
ON public.footer_links FOR SELECT
USING (status = 'active');

CREATE POLICY "Auth users can view all footer links"
ON public.footer_links FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Staff can manage footer links"
ON public.footer_links FOR ALL
TO authenticated
USING (
  has_role(auth.uid(), 'admin'::app_role)
  OR has_role(auth.uid(), 'editor'::app_role)
  OR has_role(auth.uid(), 'author'::app_role)
)
WITH CHECK (
  has_role(auth.uid(), 'admin'::app_role)
  OR has_role(auth.uid(), 'editor'::app_role)
  OR has_role(auth.uid(), 'author'::app_role)
);

CREATE TRIGGER trg_footer_links_updated_at
BEFORE UPDATE ON public.footer_links
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_footer_links_section_status_sort
ON public.footer_links (section, status, sort_order);

-- Seed example "Popular Flights" links
INSERT INTO public.footer_links (section, title, url, type, sort_order) VALUES
  ('popular_flights', 'Cheap Flights To Chennai', '/flights?to=MAA', 'custom', 1),
  ('popular_flights', 'Cheap Flights To Mumbai', '/flights?to=BOM', 'custom', 2),
  ('popular_flights', 'Cheap Flights To Delhi', '/flights?to=DEL', 'custom', 3),
  ('popular_flights', 'Cheap Flights To Hyderabad', '/flights?to=HYD', 'custom', 4),
  ('popular_flights', 'Cheap Flights To Bangalore', '/flights?to=BLR', 'custom', 5),
  ('popular_flights', 'Cheap Flights To Kolkata', '/flights?to=CCU', 'custom', 6),
  ('popular_flights', 'Cheap Flights To Ahmedabad', '/flights?to=AMD', 'custom', 7),
  ('popular_flights', 'Cheap Flights To Goa', '/flights?to=GOI', 'custom', 8),
  ('popular_flights', 'Cheap Flights To Tirupati', '/flights?to=TIR', 'custom', 9),
  ('popular_flights', 'Cheap Flights To Kochi', '/flights?to=COK', 'custom', 10),
  ('popular_flights', 'Business Class Flights To Hyderabad', '/flights?to=HYD&class=business', 'custom', 11),
  ('popular_flights', 'Business Class Flights To Mumbai', '/flights?to=BOM&class=business', 'custom', 12),
  ('popular_flights', 'Business Class Flights To Chennai', '/flights?to=MAA&class=business', 'custom', 13),
  ('popular_flights', 'Business Class Flights To Delhi', '/flights?to=DEL&class=business', 'custom', 14),
  ('popular_flights', 'Business Class Flights To Bangalore', '/flights?to=BLR&class=business', 'custom', 15),
  ('popular_flights', 'Business Class Flights To Kolkata', '/flights?to=CCU&class=business', 'custom', 16),
  ('popular_flights', 'Business Class Flights To Ahmedabad', '/flights?to=AMD&class=business', 'custom', 17);

INSERT INTO public.role_permissions (role, module) VALUES
  ('admin', 'footer_links'),
  ('editor', 'footer_links'),
  ('author', 'footer_links');
