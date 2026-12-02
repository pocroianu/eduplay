-- Learning-path assignment archiving: teachers can archive a path assignment
-- without deleting it. Archived assignments leave the active teacher views and
-- the student/parent path views; progress history stays intact.
-- The existing "Teachers manage own learning_path_assignments" policy already
-- covers UPDATE, so no policy changes are needed.

ALTER TABLE public.learning_path_assignments
  ADD COLUMN IF NOT EXISTS archived_at timestamptz NULL;

COMMENT ON COLUMN public.learning_path_assignments.archived_at IS
  'When the teacher archived this path assignment; NULL means active. Archived assignments are hidden from student/parent path views but keep progress history.';

CREATE INDEX IF NOT EXISTS idx_learning_path_assignments_class_active
  ON public.learning_path_assignments (class_id)
  WHERE archived_at IS NULL;

-- Supabase CLI dedup workaround
DO $wa$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'supabase_migrations' AND table_name = 'schema_migrations'
  ) THEN
    EXECUTE format('DELETE FROM supabase_migrations.schema_migrations WHERE version = %L', '20261202160000');
  END IF;
END
$wa$;
