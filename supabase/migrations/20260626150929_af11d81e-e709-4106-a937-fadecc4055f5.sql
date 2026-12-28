
-- Roles
CREATE TYPE public.app_role AS ENUM ('admin', 'user');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

-- Updated-at trigger
CREATE OR REPLACE FUNCTION public.set_updated_at() RETURNS TRIGGER LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

-- Lottery results
CREATE TYPE public.result_status AS ENUM ('draft', 'published');

CREATE TABLE public.lottery_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  draw_date DATE NOT NULL,
  lottery_name TEXT NOT NULL,
  lottery_code TEXT NOT NULL,
  result_image TEXT,
  result_pdf TEXT,
  status result_status NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_lottery_results_date ON public.lottery_results (draw_date DESC);
CREATE INDEX idx_lottery_results_status ON public.lottery_results (status);

GRANT SELECT ON public.lottery_results TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lottery_results TO authenticated;
GRANT ALL ON public.lottery_results TO service_role;

ALTER TABLE public.lottery_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view published results" ON public.lottery_results FOR SELECT USING (status = 'published');
CREATE POLICY "Admins can view all results" ON public.lottery_results FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert results" ON public.lottery_results FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update results" ON public.lottery_results FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete results" ON public.lottery_results FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_lottery_results_updated BEFORE UPDATE ON public.lottery_results
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Website settings (singleton row)
CREATE TABLE public.website_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name TEXT NOT NULL DEFAULT 'Shivam Lottery Agency',
  logo_url TEXT,
  phone TEXT NOT NULL DEFAULT '+91 88919 26998',
  whatsapp TEXT NOT NULL DEFAULT '+91 88919 26998',
  address TEXT NOT NULL DEFAULT '10/532, Kannimari, Chittur, Palakkad, Kerala 678534',
  instagram TEXT DEFAULT 'https://www.instagram.com/shivam_lottery_agency/',
  facebook TEXT DEFAULT 'https://www.facebook.com/p/Shivam-lottery-agency-61556164529541/',
  google_map TEXT,
  footer_text TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.website_settings TO anon, authenticated;
GRANT INSERT, UPDATE ON public.website_settings TO authenticated;
GRANT ALL ON public.website_settings TO service_role;
ALTER TABLE public.website_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view settings" ON public.website_settings FOR SELECT USING (true);
CREATE POLICY "Admins can insert settings" ON public.website_settings FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update settings" ON public.website_settings FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

INSERT INTO public.website_settings (company_name) VALUES ('Shivam Lottery Agency');

-- Bootstrap: first authenticated user to call gets admin role if no admin exists
CREATE OR REPLACE FUNCTION public.claim_admin()
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid UUID := auth.uid();
BEGIN
  IF _uid IS NULL THEN RETURN FALSE; END IF;
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') THEN
    RETURN FALSE;
  END IF;
  INSERT INTO public.user_roles (user_id, role) VALUES (_uid, 'admin');
  RETURN TRUE;
END; $$;
GRANT EXECUTE ON FUNCTION public.claim_admin() TO authenticated;
