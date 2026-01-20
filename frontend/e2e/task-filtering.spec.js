import { test, expect } from '@playwright/test';

test.describe('Task Filtering', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    
    await page.fill('input[placeholder*="タスクのタイトル"]', '完了タスク');
    await page.click('button:has-text("作成")');
    await expect(page.locator('text=完了タスク')).toBeVisible();
    
    await page.locator('.task-item').first().locator('button').first().click();
    await page.fill('input[placeholder*="タスクのタイトル"]', '未完了タスク');
    await page.click('button:has-text("作成")');
    await expect(page.locator('text=未完了タスク')).toBeVisible();
  });

  test('should filter tasks by completed status', async ({ page }) => {
    await page.selectOption('select:nth-of-type(1)', 'completed');
    await expect(page.locator('text=完了タスク')).toBeVisible();
    await expect(page.locator('text=未完了タスク')).not.toBeVisible();
  });

  test('should filter tasks by pending status', async ({ page }) => {
    await page.selectOption('select:nth-of-type(1)', 'pending');
    await expect(page.locator('text=未完了タスク')).toBeVisible();
    await expect(page.locator('text=完了タスク')).not.toBeVisible();
  });

  test('should show all tasks when status filter is set to all', async ({ page }) => {
    await page.selectOption('select:nth-of-type(1)', 'completed');
    await page.selectOption('select:nth-of-type(1)', 'all');
    
    await expect(page.locator('text=完了タスク')).toBeVisible();
    await expect(page.locator('text=未完了タスク')).toBeVisible();
  });

  test('should filter tasks by high priority', async ({ page }) => {
    await page.fill('input[placeholder*="タスクのタイトル"]', '高優先度タスク');
    await page.selectOption('select', 'high');
    await page.click('button:has-text("作成")');
    
    await page.selectOption('select:nth-of-type(2)', 'high');
    await expect(page.locator('text=高優先度タスク')).toBeVisible();
  });

  test('should filter tasks by low priority', async ({ page }) => {
    await page.fill('input[placeholder*="タスクのタイトル"]', '低優先度タスク');
    await page.selectOption('select', 'low');
    await page.click('button:has-text("作成")');
    
    await page.selectOption('select:nth-of-type(2)', 'low');
    await expect(page.locator('text=低優先度タスク')).toBeVisible();
  });

  test('should show all tasks when priority filter is set to all', async ({ page }) => {
    await page.fill('input[placeholder*="タスクのタイトル"]', '高優先度タスク');
    await page.selectOption('select', 'high');
    await page.click('button:has-text("作成")');
    
    await page.selectOption('select:nth-of-type(2)', 'high');
    await page.selectOption('select:nth-of-type(2)', 'all');
    
    await expect(page.locator('text=完了タスク')).toBeVisible();
    await expect(page.locator('text=未完了タスク')).toBeVisible();
    await expect(page.locator('text=高優先度タスク')).toBeVisible();
  });

  test('should combine status and priority filters', async ({ page }) => {
    await page.fill('input[placeholder*="タスクのタイトル"]', '高優先度未完了タスク');
    await page.selectOption('select', 'high');
    await page.click('button:has-text("作成")');
    
    await page.selectOption('select:nth-of-type(1)', 'pending');
    await page.selectOption('select:nth-of-type(2)', 'high');
    
    await expect(page.locator('text=高優先度未完了タスク')).toBeVisible();
    await expect(page.locator('text=未完了タスク')).not.toBeVisible();
  });
});
