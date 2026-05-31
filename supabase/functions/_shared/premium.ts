/**
 * Returns a 403 Response if the org settings do not have premium_unlocked: true.
 * Pass the already-fetched settings object to avoid an extra DB query.
 */
export function requirePremium(
  settings: Record<string, unknown>,
  corsHeaders: Record<string, string>,
): Response | null {
  if (!settings.premium_unlocked) {
    return new Response(
      JSON.stringify({ error: 'Premium subscription required' }),
      {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    )
  }
  return null
}
