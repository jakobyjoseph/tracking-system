CREATE TABLE public.custom_locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 80 AND name = btrim(name)),
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT custom_locations_not_builtin CHECK (lower(name) NOT IN ('clone room', 'veg room', 'table 6', 'vrms', 'genetics', 'mom room', 'other'))
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.custom_locations TO authenticated;
GRANT ALL ON public.custom_locations TO service_role;
ALTER TABLE public.custom_locations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Team full access" ON public.custom_locations FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE UNIQUE INDEX custom_locations_name_unique ON public.custom_locations (lower(name));