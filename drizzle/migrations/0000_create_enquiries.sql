CREATE TABLE public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  company text,
  role text,
  email text NOT NULL,
  phone text,
  project_location text,
  message text NOT NULL,
  file_path text,
  file_name text
);
CREATE INDEX enquiries_created_at_idx ON public.enquiries (created_at DESC);
GRANT ALL ON public.enquiries TO service_role;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "No visitor access to enquiries" ON public.enquiries FOR ALL TO anon, authenticated USING (false) WITH CHECK (false);