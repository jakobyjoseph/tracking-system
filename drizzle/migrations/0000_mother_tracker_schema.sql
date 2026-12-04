
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Team can view profiles" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)))
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.strains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  set_number int NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  trays_per_batch int NOT NULL DEFAULT 6,
  clones_per_tray int NOT NULL DEFAULT 35,
  cube_days int NOT NULL DEFAULT 42,
  pot_days int NOT NULL DEFAULT 21,
  mothers_per_pull int NOT NULL DEFAULT 2,
  at_risk boolean NOT NULL DEFAULT false,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number int NOT NULL UNIQUE,
  pull_mode text NOT NULL DEFAULT 'supply',
  kind text NOT NULL DEFAULT 'production',
  notes text,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.mothers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  strain_id uuid NOT NULL REFERENCES public.strains(id) ON DELETE CASCADE,
  source_batch int,
  supplies_batch int,
  stage text NOT NULL DEFAULT 'cube',
  location text NOT NULL DEFAULT 'genetics',
  clone_date date,
  selected_date date,
  potted_date date,
  ended_date date,
  end_reason text,
  health int,
  notes text,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.cut_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mother_id uuid NOT NULL REFERENCES public.mothers(id) ON DELETE CASCADE,
  log_date date NOT NULL DEFAULT current_date,
  cuts int NOT NULL,
  for_batch int,
  notes text,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.mother_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mother_id uuid NOT NULL REFERENCES public.mothers(id) ON DELETE CASCADE,
  log_date date NOT NULL DEFAULT current_date,
  health int,
  note text,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.env_readings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reading_date date NOT NULL DEFAULT current_date,
  strain_id uuid REFERENCES public.strains(id) ON DELETE CASCADE,
  batch_number int,
  vpd numeric,
  leaf_temp numeric,
  air_temp numeric,
  rh numeric,
  runoff_ph numeric,
  runoff_ec numeric,
  runoff_pct numeric,
  notes text,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.strain_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  strain_id uuid NOT NULL REFERENCES public.strains(id) ON DELETE CASCADE,
  note_date date NOT NULL DEFAULT current_date,
  note text NOT NULL,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['strains','batches','mothers','cut_logs','mother_logs','env_readings','strain_notes'] LOOP
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
    EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY "Team full access" ON public.%I FOR ALL TO authenticated USING (true) WITH CHECK (true)', t);
  END LOOP;
END $$;

INSERT INTO public.strains (code, set_number, sort_order, at_risk) VALUES
 ('SC',1,1,false),('WC',1,2,false),('GSH',1,3,false),('NL2',1,4,false),
 ('BD',2,1,false),('PS',2,2,false),('KCC',2,3,false),('C97',2,4,false),
 ('JJ',3,1,true),('RTZ',3,2,true),('CMK',3,3,true),('#9',3,4,false);
UPDATE public.strains SET mothers_per_pull = 3 WHERE code IN ('JJ','RTZ','CMK');
INSERT INTO public.batches (number, pull_mode, notes) VALUES (248, 'observe', 'Pull moms to learn timing; mom-batch moms still supply this set.');
