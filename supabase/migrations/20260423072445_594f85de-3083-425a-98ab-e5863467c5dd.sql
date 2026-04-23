
-- Drop existing admin-only manage policies
DROP POLICY IF EXISTS "Admins can manage menus" ON public.menus;
DROP POLICY IF EXISTS "Admins can manage menu items" ON public.menu_items;

-- Allow admin, editor, and author to manage menus
CREATE POLICY "Staff can manage menus"
ON public.menus
FOR ALL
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

-- Allow admin, editor, and author to manage menu items
CREATE POLICY "Staff can manage menu items"
ON public.menu_items
FOR ALL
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
