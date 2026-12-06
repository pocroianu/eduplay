-- Security hardening: close role-escalation and data-exposure gaps found in the
-- 2026-12 security review.
--
-- 1. handle_new_user no longer trusts a client-supplied role.
-- 2. profiles: no open INSERT policy; role/status changes need an admin or
--    the service role; UPDATE policy has a WITH CHECK.
-- 3. parent_children: parents can no longer self-insert links (links are
--    created server-side after invite-code verification).
-- 4. parent_notifications: INSERT is restricted to service_role.
-- 5. SECURITY DEFINER helpers: execute_pending_deletions is service_role only;
--    the id-lookup helpers and notify_linked_parents check the caller.
--
-- Idempotent: safe to run against a fresh or partially-applied database.

-- ---------------------------------------------------------------------------
-- 1. Signup role: privileged roles can only come from raw_app_meta_data, which
--    clients cannot set. raw_user_meta_data is limited to teacher/parent.
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
DECLARE
  v_role text;
BEGIN
  v_role := COALESCE(
    NULLIF(NEW.raw_app_meta_data->>'role', ''),
    CASE
      WHEN NEW.raw_user_meta_data->>'role' IN ('teacher', 'parent')
        THEN NEW.raw_user_meta_data->>'role'
    END,
    'teacher'
  );

  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'User'),
    v_role
  );
  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- 2. profiles
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can insert profile during signup" ON public.profiles;

DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.guard_profile_privileged_columns() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role
     OR NEW.status IS DISTINCT FROM OLD.status THEN
    IF auth.role() = 'service_role' OR public.is_admin() THEN
      RETURN NEW;
    END IF;
    -- Direct database connections (migrations, psql) carry no JWT claims.
    IF current_setting('request.jwt.claims', true) IS NULL
       OR current_setting('request.jwt.claims', true) = '' THEN
      RETURN NEW;
    END IF;
    RAISE EXCEPTION 'Changing role or status requires an administrator'
      USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.guard_profile_privileged_columns() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS guard_profile_privileged_columns ON public.profiles;
CREATE TRIGGER guard_profile_privileged_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profile_privileged_columns();

-- ---------------------------------------------------------------------------
-- 3. parent_children: links are created by the server after the invite code
--    is verified (service role bypasses RLS).
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Parents can link children" ON public.parent_children;

-- ---------------------------------------------------------------------------
-- 4. parent_notifications
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "Service role can insert notifications" ON public.parent_notifications;
CREATE POLICY "Service role can insert notifications" ON public.parent_notifications
  FOR INSERT TO service_role
  WITH CHECK (true);

-- ---------------------------------------------------------------------------
-- 5. SECURITY DEFINER helpers
-- ---------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.execute_pending_deletions() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.execute_pending_deletions() TO service_role;

-- RLS policies call these with auth.uid(), so authenticated must keep EXECUTE.
-- Each helper now only answers for the caller's own id (or the service role).
CREATE OR REPLACE FUNCTION public.get_parent_child_ids(parent_uid uuid) RETURNS SETOF uuid
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  SELECT student_id FROM parent_children
  WHERE parent_id = parent_uid AND status = 'active'
    AND (parent_uid = auth.uid() OR auth.role() = 'service_role');
$$;

CREATE OR REPLACE FUNCTION public.get_parent_student_class_ids(parent_uuid uuid) RETURNS SETOF uuid
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  SELECT DISTINCT s.class_id
  FROM public.students s
  LEFT JOIN public.parent_children pc ON s.id = pc.student_id
  WHERE s.class_id IS NOT NULL
    AND (
      (pc.parent_id = parent_uuid AND pc.status = 'active')
      OR s.parent_id = parent_uuid
    )
    AND (parent_uuid = auth.uid() OR auth.role() = 'service_role');
$$;

CREATE OR REPLACE FUNCTION public.get_parent_student_ids(parent_uuid uuid) RETURNS SETOF uuid
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  SELECT DISTINCT s.id
  FROM public.students s
  LEFT JOIN public.parent_children pc ON s.id = pc.student_id
  WHERE ((pc.parent_id = parent_uuid AND pc.status = 'active')
     OR s.parent_id = parent_uuid)
    AND (parent_uuid = auth.uid() OR auth.role() = 'service_role');
$$;

CREATE OR REPLACE FUNCTION public.get_teacher_class_ids(teacher_uuid uuid) RETURNS SETOF uuid
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  SELECT id FROM public.classes
  WHERE teacher_id = teacher_uuid
    AND (teacher_uuid = auth.uid() OR auth.role() = 'service_role');
$$;

CREATE OR REPLACE FUNCTION public.get_teacher_student_ids(teacher_uuid uuid) RETURNS SETOF uuid
    LANGUAGE sql STABLE SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  SELECT s.id FROM public.students s
  WHERE s.class_id IN (SELECT id FROM public.classes WHERE teacher_id = teacher_uuid)
    AND (teacher_uuid = auth.uid() OR auth.role() = 'service_role');
$$;

-- Students ask for their own classmates; teachers and parents may ask about
-- the students they are responsible for.
CREATE OR REPLACE FUNCTION public.get_student_classmates(p_student_id uuid) RETURNS TABLE(id uuid)
    LANGUAGE sql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
  SELECT s.id
  FROM students s
  WHERE s.class_id IS NOT NULL
    AND s.class_id = (SELECT class_id FROM students WHERE id = p_student_id)
    AND s.id <> p_student_id
    AND (
      p_student_id = auth.uid()
      OR auth.role() = 'service_role'
      OR p_student_id IN (SELECT public.get_teacher_student_ids(auth.uid()))
      OR p_student_id IN (SELECT public.get_parent_student_ids(auth.uid()))
    );
$$;

-- Only the service role, an admin, the student themself, or the student's
-- teacher may notify a student's parents.
CREATE OR REPLACE FUNCTION public.notify_linked_parents(
    p_student_id uuid, p_type text, p_title text, p_message text,
    p_data jsonb DEFAULT '{}'::jsonb
) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'public'
    AS $$
BEGIN
  IF NOT (
    auth.role() = 'service_role'
    OR public.is_admin()
    OR p_student_id = auth.uid()
    OR p_student_id IN (SELECT public.get_teacher_student_ids(auth.uid()))
  ) THEN
    RAISE EXCEPTION 'Not allowed to notify parents of this student'
      USING ERRCODE = '42501';
  END IF;

  INSERT INTO parent_notifications (parent_id, student_id, type, title, message, data)
  SELECT
    pc.parent_id,
    p_student_id,
    p_type,
    p_title,
    p_message,
    p_data
  FROM parent_children pc
  WHERE pc.student_id = p_student_id
    AND pc.status = 'active'
  UNION
  SELECT
    s.parent_id,
    p_student_id,
    p_type,
    p_title,
    p_message,
    p_data
  FROM students s
  WHERE s.id = p_student_id
    AND s.parent_id IS NOT NULL
    AND NOT EXISTS (
      SELECT 1 FROM parent_children pc
      WHERE pc.parent_id = s.parent_id
        AND pc.student_id = s.id
        AND pc.status = 'active'
    );
END;
$$;

-- Supabase CLI dedup workaround
DO $wa$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'supabase_migrations' AND table_name = 'schema_migrations'
  ) THEN
    EXECUTE format('DELETE FROM supabase_migrations.schema_migrations WHERE version = %L', '20261202000000');
  END IF;
END
$wa$;
