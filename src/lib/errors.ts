
/**
 * Sanitizes error messages for user display.
 * In production: returns generic user-friendly messages.
 * In development: returns the raw error message for debugging.
 */
export function sanitizeError(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const message = error instanceof Error ? error.message : String(error)

  // In development, show raw errors for debugging
  if (import.meta.env.DEV) {
    return message
  }

  // Map known error patterns to friendly messages
  const patterns: [RegExp, string][] = [
    [/duplicate key|already exists|unique constraint/i, 'This item already exists in Skiru.'],
    [/violates foreign key/i, 'This item is referenced by other data and cannot be modified.'],
    [/permission denied|row-level security/i, 'You do not have permission to perform this action.'],
    [/invalid input syntax/i, 'Please check your input and try again.'],
    [/not found|no rows/i, 'The requested item was not found.'],
    [/Invalid login credentials/i, 'Invalid email or password.'],
    [/Email not confirmed/i, 'Please check your email to confirm your account.'],
    [/User already registered/i, 'An account with this email already exists.'],
    [/rate limit|too many requests/i, 'Too many requests. Please wait a moment and try again.'],
    [/premium subscription required/i, 'This feature requires a premium subscription.'],
    [/network|fetch|CORS/i, 'Network error. Please check your connection and try again.'],
  ]

  for (const [pattern, friendly] of patterns) {
    if (pattern.test(message)) return friendly
  }

  return fallback
}
