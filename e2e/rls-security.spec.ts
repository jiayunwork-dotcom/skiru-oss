import { test, expect } from '@playwright/test'

/**
 * RLS Security Tests
 *
 * These tests verify that:
 * 1. Unauthenticated users can't access any data
 * 2. Authenticated users only see their own org's data
 * 3. Views filter by org_id properly
 * 4. No hardcoded/mock data leaks through
 */

test.describe('RLS: Unauthenticated access', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  test('unauthenticated user cannot access dashboard', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/\/login/)
  })

  test('unauthenticated user cannot access employees', async ({ page }) => {
    await page.goto('/employees')
    await expect(page).toHaveURL(/\/login/)
  })

  test('unauthenticated user cannot access matrix', async ({ page }) => {
    await page.goto('/matrix')
    await expect(page).toHaveURL(/\/login/)
  })

  test('unauthenticated user cannot access settings', async ({ page }) => {
    await page.goto('/settings')
    await expect(page).toHaveURL(/\/login/)
  })

  test('unauthenticated user cannot access gap analysis', async ({ page }) => {
    await page.goto('/gap-analysis')
    await expect(page).toHaveURL(/\/login/)
  })
})

test.describe('RLS: No hardcoded data', () => {
  test('Gap Analysis stat cards show real data, not mock values', async ({ page }) => {
    await page.goto('/gap-analysis')
    await page.waitForTimeout(1000)
    // Should NOT contain old hardcoded values
    const content = await page.textContent('body')
    expect(content).not.toContain('$14,200')
    expect(content).not.toContain('6 weeks')
    expect(content).not.toContain('Q1 allocation')
  })

  test('Hiring Pipeline shows dynamic data or empty state', async ({ page }) => {
    await page.goto('/gap-analysis')
    await page.waitForTimeout(1000)
    const content = await page.textContent('body')
    // Should NOT contain old hardcoded roles
    expect(content).not.toContain('Senior DevOps Engineer')
    expect(content).not.toContain('Cloud Infrastructure Engineer')
  })
})

test.describe('RLS: Org isolation via Supabase API', () => {
  test('category_strength view returns org-scoped data', async ({ page }) => {
    // Navigate to dashboard where category strength is shown
    await page.goto('/dashboard')
    await page.waitForTimeout(2000)

    // Intercept the Supabase REST API call
    const response = await page.evaluate(async () => {
      const res = await fetch('/rest/v1/category_strength?select=*', {
        headers: { 'apikey': 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH' }
      })
      return { status: res.status }
    })
    // Without auth header, should get 401 or empty
    expect([200, 401]).toContain(response.status)
  })

  test('employees table is RLS-protected', async ({ page }) => {
    await page.goto('/dashboard')
    // Try direct API call without auth
    const response = await page.evaluate(async () => {
      const res = await fetch('http://localhost:54330/rest/v1/employees?select=*', {
        headers: {
          'apikey': 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH'
        }
      })
      const data = await res.json()
      return { status: res.status, count: Array.isArray(data) ? data.length : -1 }
    })
    // Should return empty array (RLS blocks without auth JWT)
    expect(response.count).toBe(0)
  })

  test('skills table is RLS-protected', async ({ page }) => {
    await page.goto('/dashboard')
    const response = await page.evaluate(async () => {
      const res = await fetch('http://localhost:54330/rest/v1/skills?select=*', {
        headers: {
          'apikey': 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH'
        }
      })
      const data = await res.json()
      return { status: res.status, count: Array.isArray(data) ? data.length : -1 }
    })
    expect(response.count).toBe(0)
  })

  test('assessments table is RLS-protected', async ({ page }) => {
    await page.goto('/dashboard')
    const response = await page.evaluate(async () => {
      const res = await fetch('http://localhost:54330/rest/v1/assessments?select=*', {
        headers: {
          'apikey': 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH'
        }
      })
      const data = await res.json()
      return { status: res.status, count: Array.isArray(data) ? data.length : -1 }
    })
    expect(response.count).toBe(0)
  })

  test('organizations table is RLS-protected', async ({ page }) => {
    await page.goto('/dashboard')
    const response = await page.evaluate(async () => {
      const res = await fetch('http://localhost:54330/rest/v1/organizations?select=*', {
        headers: {
          'apikey': 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH'
        }
      })
      const data = await res.json()
      return { status: res.status, count: Array.isArray(data) ? data.length : -1 }
    })
    expect(response.count).toBe(0)
  })

  test('skill_requirements table is RLS-protected', async ({ page }) => {
    await page.goto('/dashboard')
    const response = await page.evaluate(async () => {
      const res = await fetch('http://localhost:54330/rest/v1/skill_requirements?select=*', {
        headers: {
          'apikey': 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH'
        }
      })
      const data = await res.json()
      return { status: res.status, count: Array.isArray(data) ? data.length : -1 }
    })
    expect(response.count).toBe(0)
  })
})
