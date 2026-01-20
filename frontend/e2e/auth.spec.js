import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('should show login form initially', async ({ page }) => {
    await page.waitForSelector('.auth-container');
    await expect(page.locator('.auth-container')).toBeVisible();
    await expect(page.locator('text=ログイン')).toBeVisible();
    await expect(page.locator('text=登録')).toBeVisible();
  });

  test('should register a new user', async ({ page }) => {
    await page.click('text=登録');

    await page.fill('#register-email', 'e2e@example.com');
    await page.fill('#register-password', 'password123');
    await page.click('button:has-text("登録")');

    await page.waitForSelector('.user-info');
    await expect(page.locator('.user-info')).toBeVisible();
    await expect(page.locator('text=ようこそ、e2e@example.com')).toBeVisible();
  });

  test('should login with existing user', async ({ page }) => {
    await page.click('text=ログイン');

    await page.fill('#login-email', 'admin@example.com');
    await page.fill('#login-password', 'admin123');
    await page.click('button:has-text("ログイン")');

    await page.waitForSelector('.user-info');
    await expect(page.locator('.user-info')).toBeVisible();
  });

  test('should show error on failed login', async ({ page }) => {
    await page.click('text=ログイン');

    await page.fill('#login-email', 'wrong@example.com');
    await page.fill('#login-password', 'wrongpassword');
    await page.click('button:has-text("ログイン")');

    await page.waitForSelector('.alert');
    await expect(page.locator('.alert')).toBeVisible();
  });

  test('should logout successfully', async ({ page }) => {
    await page.click('text=ログイン');

    await page.fill('#login-email', 'admin@example.com');
    await page.fill('#login-password', 'admin123');
    await page.click('button:has-text("ログイン")');

    await page.waitForSelector('.user-info');
    await page.click('.logout-btn');

    await page.waitForSelector('.auth-container');
    await expect(page.locator('.auth-container')).toBeVisible();
  });

  test('should toggle between login and register tabs', async ({ page }) => {
    await expect(page.locator('text=ログイン').locator('..')).toHaveClass(/active/);
    
    await page.click('text=登録');
    await expect(page.locator('text=登録').locator('..')).toHaveClass(/active/);
    
    await page.click('text=ログイン');
    await expect(page.locator('text=ログイン').locator('..')).toHaveClass(/active/);
  });

  test('should persist session on page reload', async ({ page }) => {
    await page.click('text=ログイン');

    await page.fill('#login-email', 'admin@example.com');
    await page.fill('#login-password', 'admin123');
    await page.click('button:has-text("ログイン")');

    await page.waitForSelector('.user-info');
    await page.reload();
    
    await page.waitForSelector('.user-info');
    await expect(page.locator('.user-info')).toBeVisible();
  });
});
