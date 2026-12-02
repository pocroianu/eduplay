-- Assignment archiving: teachers can archive an assignment without deleting it.
-- Archived assignments leave the active teacher views and the student/parent
-- to-do lists; submissions and history stay intact.

ALTER TABLE public.assignments
  ADD COLUMN IF NOT EXISTS archived_at timestamptz NULL;

COMMENT ON COLUMN public.assignments.archived_at IS
  'When the teacher archived this assignment; NULL means active. Archived assignments are hidden from to-do lists but keep their submissions.';

CREATE INDEX IF NOT EXISTS idx_assignments_class_active
  ON public.assignments (class_id)
  WHERE archived_at IS NULL;

-- Supabase CLI dedup workaround
DO $wa$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'supabase_migrations' AND table_name = 'schema_migrations'
  ) THEN
    EXECUTE format('DELETE FROM supabase_migrations.schema_migrations WHERE version = %L', '20261202141500');
  END IF;
END
$wa$;
