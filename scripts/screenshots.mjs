#!/usr/bin/env node
/**
 * Takes screenshots of key app pages for GitHub README / docs.
 *
 * Usage:
 *   1. Start the dev server:  npm run dev
 *   2. First run (saves login session):
 *        npm run screenshots -- --login
 *      A browser opens — log in manually, then press Enter in the terminal.
 *   3. Subsequent runs (reuses saved session):
 *        npm run screenshots
 *
 * Options:
 *   --login              Open a browser to log in and save session
 *   --base-url <url>     Override dev server URL (default: http://localhost:5173)
 *   --dark               Use dark color scheme
 *
 * Screenshots are saved to ./screenshots/
 */

import { chromium } from '@playwright/test';
import { mkdirSync, existsSync, readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createInterface } from 'readline';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = resolve(__dirname, '..', 'screenshots');
const AUTH_FILE = resolve(__dirname, '..', '.auth-state.json');
const BASE_URL = process.argv.includes('--base-url')
  ? process.argv[process.argv.indexOf('--base-url') + 1]
  : 'http://localhost:5173';
const LOGIN_MODE = process.argv.includes('--login');
const DARK = process.argv.includes('--dark');

const VIEWPORT = { width: 1440, height: 900 };

const PAGES = [
  { name: 'login',        path: '/login',        auth: false },
  { name: 'dashboard',    path: '/dashboard',     auth: true },
  { name: 'matrix',       path: '/matrix',        auth: true },
  { name: 'employees',    path: '/employees',     auth: true },
  { name: 'skills',       path: '/skills',        auth: true },
  { name: 'teams',        path: '/teams',         auth: true },
  { name: 'gap-analysis', path: '/gap-analysis',  auth: true },
  { name: 'reports',      path: '/reports',       auth: true },
  { name: 'settings',     path: '/settings',      auth: true },
];

function waitForEnter(prompt) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((res) => rl.question(prompt, () => { rl.close(); res(); }));
}

async function login() {
  console.log('Opening browser — log in to skiru, then come back here and press Enter.\n');
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({ viewport: VIEWPORT, colorScheme: DARK ? 'dark' : 'light' });
  const page = await context.newPage();
  await page.goto(`${BASE_URL}/login`);

  await waitForEnter('Press Enter after you have logged in...');

  await context.storageState({ path: AUTH_FILE });
  console.log(`Session saved to ${AUTH_FILE}\n`);
  await browser.close();
}

async function takeScreenshots() {
  mkdirSync(OUT_DIR, { recursive: true });

  const hasAuth = existsSync(AUTH_FILE);
  if (!hasAuth) {
    console.log('No saved session found. Run with --login first to authenticate.\n');
    console.log('  npm run screenshots -- --login\n');
    process.exit(1);
  }

  const browser = await chromium.launch();

  // Unauthenticated context for login page
  const unauthCtx = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
    colorScheme: DARK ? 'dark' : 'light',
  });
  const loginPage = await unauthCtx.newPage();
  console.log('📸 login');
  await loginPage.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle' });
  await loginPage.waitForTimeout(500);
  await loginPage.screenshot({ path: resolve(OUT_DIR, 'login.png') });
  await unauthCtx.close();

  // Authenticated context for app pages
  const authCtx = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 2,
    colorScheme: DARK ? 'dark' : 'light',
    storageState: AUTH_FILE,
  });
  const page = await authCtx.newPage();

  for (const { name, path } of PAGES.filter(p => p.auth)) {
    console.log(`📸 ${name}`);
    await page.goto(`${BASE_URL}${path}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);
    await page.screenshot({ path: resolve(OUT_DIR, `${name}.png`) });
  }

  await browser.close();
  console.log(`\n✅ ${PAGES.length} screenshots saved to ./screenshots/`);
}

async function run() {
  if (LOGIN_MODE) {
    await login();
  }
  await takeScreenshots();
}

run().catch((err) => {
  console.error('Screenshot script failed:', err);
  process.exit(1);
});
