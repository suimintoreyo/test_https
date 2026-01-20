import { test, expect } from '@playwright/test';

test.describe('Task Creation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should create a new task with all fields', async ({ page }) => {
    await page.fill('input[placeholder*="タスクのタイトル"]', 'テストタスク');
    await page.fill('textarea[placeholder*="タスクの詳細"]', 'テスト説明');
    await page.selectOption('select', 'high');
    await page.fill('input[type="date"]', '2024-12-31');
    await page.click('button:has-text("作成")');

    await expect(page.locator('text=テストタスク')).toBeVisible();
    await expect(page.locator('text=テスト説明')).toBeVisible();
    await expect(page.locator('.bg-red-100:has-text("high")')).toBeVisible();
    await expect(page.locator('text=2024')).toBeVisible();
  });

  test('should create a task with minimal fields', async ({ page }) => {
    await page.fill('input[placeholder*="タスクのタイトル"]', 'シンプルタスク');
    await page.click('button:has-text("作成")');

    await expect(page.locator('text=シンプルタスク')).toBeVisible();
  });

  test('should show validation error when title is empty', async ({ page }) => {
    await page.click('button:has-text("作成")');

    await expect(page.locator('text=タイトルを入力してください')).toBeVisible();
  });

  test('should clear form after submission', async ({ page }) => {
    await page.fill('input[placeholder*="タスクのタイトル"]', 'テストタスク');
    await page.click('button:has-text("作成")');

    await expect(page.locator('input[placeholder*="タスクのタイトル"]')).toHaveValue('');
    await expect(page.locator('textarea[placeholder*="タスクの詳細"]')).toHaveValue('');
    await expect(page.locator('select')).toHaveValue('medium');
    await expect(page.locator('input[type="date"]')).toHaveValue('');
  });

  test('should add task to the top of the list', async ({ page }) => {
    await page.fill('input[placeholder*="タスクのタイトル"]', '最初のタスク');
    await page.click('button:has-text("作成")');

    await page.fill('input[placeholder*="タスクのタイトル"]', '2番目のタスク');
    await page.click('button:has-text("作成")');

    const taskItems = page.locator('.task-item');
    await expect(taskItems.first()).toContainText('2番目のタスク');
    await expect(taskItems.nth(1)).toContainText('最初のタスク');
  });
});
