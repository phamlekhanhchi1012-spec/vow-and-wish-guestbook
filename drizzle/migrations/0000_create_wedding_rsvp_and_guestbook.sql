CREATE TABLE public.rsvp_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  attending boolean NOT NULL,
  guest_count integer NOT NULL DEFAULT 1,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT rsvp_name_length CHECK (char_length(btrim(full_name)) BETWEEN 1 AND 120),
  CONSTRAINT rsvp_guest_count_range CHECK (guest_count BETWEEN 1 AND 10),
  CONSTRAINT rsvp_notes_length CHECK (char_length(notes) <= 1000)
);
ALTER TABLE public.rsvp_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can submit an RSVP" ON public.rsvp_submissions FOR INSERT TO anon, authenticated WITH CHECK (true);
GRANT INSERT ON public.rsvp_submissions TO anon, authenticated;

CREATE TABLE public.guestbook_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  guest_name text NOT NULL,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT guestbook_name_length CHECK (char_length(btrim(guest_name)) BETWEEN 1 AND 120),
  CONSTRAINT guestbook_message_length CHECK (char_length(btrim(message)) BETWEEN 1 AND 600)
);
ALTER TABLE public.guestbook_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read guestbook wishes" ON public.guestbook_entries FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can submit a guestbook wish" ON public.guestbook_entries FOR INSERT TO anon, authenticated WITH CHECK (true);
GRANT SELECT, INSERT ON public.guestbook_entries TO anon, authenticated;
CREATE INDEX guestbook_entries_created_at_idx ON public.guestbook_entries (created_at DESC, id DESC);