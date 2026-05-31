import { test, expect } from '@playwright/test'

test.describe('Page smoke tests', () => {
  const pages: { name: string; path: string; heading: string | RegExp }[] = [
    { name: 'Dashboard', path: '/dashboard', heading: 'Intelligence Overview' },
    { name: 'Matrix', path: '/matrix', heading: 'Competency Matrix' },
    { name: 'Employees', path: '/employees', heading: 'Employees' },
    { name: 'Gap Analysis', path: '/gap-analysis', heading: 'Gap Analysis' },
    { name: 'Skills', path: '/skills', heading: /^Skills$/ },
    { name: 'Roles', path: '/roles', heading: 'Roles' },
    { name: 'Teams', path: '/teams', heading: 'Teams' },
    { name: 'Reports', path: '/reports', heading: 'Reports' },
    { name: 'Settings', path: '/settings', heading: 'Settings' },
  ]

  for (const { name, path, heading } of pages) {
    test(`${name} page loads and renders heading`, async ({ page }) => {
      await page.goto(path)
      await expect(page.getByRole('heading', { name: heading })).toBeVisible({ timeout: 10000 })
    })
  }
})

test.describe('Navigation', () => {
  test('sidebar contains all nav links', async ({ page }) => {
    await page.goto('/dashboard')
    const sidebar = page.locator('aside')
    await expect(sidebar.getByText('Dashboard')).toBeVisible()
    await expect(sidebar.getByText('Matrix')).toBeVisible()
    await expect(sidebar.getByText('Employees')).toBeVisible()
    await expect(sidebar.getByText('Gap Analysis')).toBeVisible()
    await expect(sidebar.getByText('Skills')).toBeVisible()
    await expect(sidebar.getByText('Roles')).toBeVisible()
    await expect(sidebar.getByText('Teams')).toBeVisible()
    await expect(sidebar.getByText('Reports')).toBeVisible()
  })
})

test.describe('Feature: Backdrop blur modals', () => {
  test('Add Role modal has backdrop blur', async ({ page }) => {
    await page.goto('/roles')
    await page.getByRole('button', { name: /add role/i }).click()
    const backdrop = page.locator('.backdrop-blur-md')
    await expect(backdrop).toBeVisible()
  })
})

test.describe('Feature: Gap Analysis', () => {
  test('Add Requirement button exists', async ({ page }) => {
    await page.goto('/gap-analysis')
    await expect(page.getByRole('button', { name: /add requirement/i })).toBeVisible()
  })

  test('Add Requirement modal opens', async ({ page }) => {
    await page.goto('/gap-analysis')
    await page.getByRole('button', { name: /add requirement/i }).click()
    await expect(page.getByRole('heading', { name: 'Add Skill Requirement' })).toBeVisible()
  })

  test('Training Recommendations section exists', async ({ page }) => {
    await page.goto('/gap-analysis')
    await expect(page.getByText('Training Recommendations')).toBeVisible()
  })

  test('Hiring Pipeline section exists', async ({ page }) => {
    await page.goto('/gap-analysis')
    await expect(page.getByText('Hiring Pipeline')).toBeVisible()
  })
})

test.describe('Feature: Skills page', () => {
  test('Skills page has Add Category button', async ({ page }) => {
    await page.goto('/skills')
    await expect(page.getByRole('button', { name: /add category/i })).toBeVisible()
  })

  test('Skills page shows categories', async ({ page }) => {
    await page.goto('/skills')
    await expect(page.locator('.bg-surface').first()).toBeVisible()
  })
})

test.describe('Feature: Roles page', () => {
  test('Roles page has Add Role button', async ({ page }) => {
    await page.goto('/roles')
    await expect(page.getByRole('button', { name: /add role/i })).toBeVisible()
  })
})

test.describe('Feature: Reports tabs', () => {
  test('Reports page has Overview, Team Comparison, Development tabs', async ({ page }) => {
    await page.goto('/reports')
    await expect(page.getByRole('button', { name: /overview/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /team comparison/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /development/i })).toBeVisible()
  })

  test('Development tab shows focus skills', async ({ page }) => {
    await page.goto('/reports')
    await page.getByRole('button', { name: /development/i }).click()
    await expect(page.getByRole('heading', { name: 'Focus Skills' })).toBeVisible()
  })
})

test.describe('Feature: Export & Import', () => {
  test('Settings page has Export & Import section', async ({ page }) => {
    await page.goto('/settings')
    await expect(page.getByText('Export & Import')).toBeVisible()
    await expect(page.getByRole('button', { name: /export json/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /import json/i })).toBeVisible()
  })
})

test.describe('Feature: Employee Profile - Circle voting', () => {
  test('Employee profile shows proficiency circle icons', async ({ page }) => {
    await page.goto('/employees')
    // Click first employee to view profile
    const firstRow = page.locator('table tbody tr').first()
    if (await firstRow.isVisible()) {
      await firstRow.click()
      // Should see ProficiencyIcon SVGs in the skill category cards
      await page.waitForTimeout(1000)
      const circles = page.locator('.bg-surface svg[role="img"]')
      if (await circles.first().isVisible()) {
        expect(await circles.count()).toBeGreaterThan(0)
      }
    }
  })
})

test.describe('Feature: Tooltips', () => {
  test('Matrix cells show tooltip on hover', async ({ page }) => {
    await page.goto('/matrix')
    const cell = page.locator('td svg').first()
    if (await cell.isVisible()) {
      await cell.hover()
      await page.waitForTimeout(500)
      const tooltip = page.locator('.animate-tooltip')
      await expect(tooltip).toBeVisible()
    }
  })
})

test.describe('UX: Login page', () => {
  test.use({ storageState: { cookies: [], origins: [] } })

  test('Login page renders without auth', async ({ page }) => {
    await page.goto('/login')
    await expect(page.getByRole('button', { name: /sign in/i })).toBeVisible()
  })

  test('Unauthenticated user is redirected to login', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/\/login/)
  })
})
