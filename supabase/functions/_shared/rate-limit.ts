import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

/**
 * Check rate limit for an AI edge function.
 * Returns a 429 Response if limit exceeded, or null if OK.
 * Uses Postgres-backed counter (works across ephemeral Deno isolates).
 */
export async function checkRateLimit(
  userId: string,
  functionName: string,
  corsHeaders: Record<string, string>,
  maxRequests = 10,
  windowMinutes = 1,
): Promise<Response | null> {
  // Use service-role client to call SECURITY DEFINER function
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  const { data: allowed, error } = await supabase.rpc('check_rate_limit', {
    p_user_id: userId,
    p_function_name: functionName,
    p_max_requests: maxRequests,
    p_window_minutes: windowMinutes,
  })

  if (error) {
    console.error('Rate limit check failed:', error)
    // Fail open — don't block users if rate limiting is broken
    return null
  }

  if (!allowed) {
    return new Response(
      JSON.stringify({ error: 'Rate limit exceeded. Please try again later.', retryAfter: windowMinutes * 60 }),
      {
        status: 429,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
          'Retry-After': String(windowMinutes * 60),
        },
      },
    )
  }

  return null
}
