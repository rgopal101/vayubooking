
-- Add loyalty points balance to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS loyalty_points numeric NOT NULL DEFAULT 0;

-- Loyalty earning/redeeming rules (admin-configurable)
CREATE TABLE public.loyalty_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action_type text NOT NULL, -- 'booking_confirmed', 'signup', 'referral', 'payment', 'redeem_discount', 'redeem_wallet'
  label text NOT NULL,
  points integer NOT NULL DEFAULT 0,
  points_type text NOT NULL DEFAULT 'earn', -- 'earn' or 'redeem'
  min_amount numeric DEFAULT 0,
  max_points integer DEFAULT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.loyalty_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage loyalty rules" ON public.loyalty_rules FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Public can view active loyalty rules" ON public.loyalty_rules FOR SELECT TO public USING (is_active = true);

-- Loyalty transactions log
CREATE TABLE public.loyalty_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action_type text NOT NULL,
  description text,
  points integer NOT NULL DEFAULT 0,
  points_type text NOT NULL DEFAULT 'earn', -- 'earn' or 'redeem'
  balance_after numeric NOT NULL DEFAULT 0,
  reference_id text DEFAULT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.loyalty_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage loyalty transactions" ON public.loyalty_transactions FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Users can view own loyalty transactions" ON public.loyalty_transactions FOR SELECT TO authenticated USING (
  profile_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
);
CREATE POLICY "Authenticated can insert own loyalty transactions" ON public.loyalty_transactions FOR INSERT TO authenticated WITH CHECK (
  profile_id IN (SELECT id FROM profiles WHERE user_id = auth.uid())
);

-- Trigger for updated_at on loyalty_rules
CREATE TRIGGER update_loyalty_rules_updated_at BEFORE UPDATE ON public.loyalty_rules FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Seed default loyalty rules
INSERT INTO public.loyalty_rules (action_type, label, points, points_type, min_amount) VALUES
  ('signup', 'Sign Up Bonus', 50, 'earn', 0),
  ('booking_confirmed', 'Flight Booking', 10, 'earn', 0),
  ('referral_given', 'Referral Given', 25, 'earn', 0),
  ('redeem_wallet', 'Redeem to Wallet', 100, 'redeem', 0);
