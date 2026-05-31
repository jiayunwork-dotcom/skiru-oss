-- Rate limiting table for AI edge functions
CREATE TABLE rate_limits (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  function_name text NOT NULL,
  window_start timestamptz NOT NULL DEFAULT now(),
  request_count int NOT NULL DEFAULT 1,
  PRIMARY KEY (user_id, function_name)
);

-- Enable RLS (but allow service-role access via SECURITY DEFINER function)
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;

-- Rate limit check function: returns true if within limit, false if exceeded
-- Uses upsert pattern: resets window if expired, increments if within window
CREATE OR REPLACE FUNCTION check_rate_limit(
  p_user_id uuid,
  p_function_name text,
  p_max_requests int DEFAULT 10,
  p_window_minutes int DEFAULT 1
) RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count int;
BEGIN
  -- Cleanup stale rows older than 1 hour (self-cleaning)
  DELETE FROM rate_limits
  WHERE window_start < now() - interval '1 hour';

  -- Upsert: reset window if expired, increment if within window
  INSERT INTO rate_limits (user_id, function_name, window_start, request_count)
  VALUES (p_user_id, p_function_name, now(), 1)
  ON CONFLICT (user_id, function_name) DO UPDATE SET
    request_count = CASE
      WHEN rate_limits.window_start < now() - (p_window_minutes || ' minutes')::interval
        THEN 1
      ELSE rate_limits.request_count + 1
    END,
    window_start = CASE
      WHEN rate_limits.window_start < now() - (p_window_minutes || ' minutes')::interval
        THEN now()
      ELSE rate_limits.window_start
    END
  RETURNING request_count INTO v_count;

  RETURN v_count <= p_max_requests;
END;
$$;
