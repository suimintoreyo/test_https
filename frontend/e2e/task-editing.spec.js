import { test, expect } from '@playwright/test';

test.describe('Task Editing', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    
    await page.fill('input[placeholder*="タスクのタイトル"]', '編集テストタスク');
    await page.fill('textarea[placeholder*="タスクの詳細"]', '元の説明');
    await page.click('button:has-text("作成")');
    await expect(page.locator('text=編集テストタスク')).toBeVisible();
  });

  test('should enter edit mode when edit button is clicked', async ({ page }) => {
    await page.locator('.task-item').getByTitle('編集').click();

    await expect(page.locator('h2')).toContainText('タスクを編集');
    await expect(page.locator('input[placeholder*="タスクのタイトル"]')).toHaveValue('編集テストタスク');
    await expect(page.locator('textarea[placeholder*="タスクの詳細"]')).toHaveValue('元の説明');
  });

  test('should update task title', async ({ page }) => {
    await page.locator('.task-item').getByTitle('編集').click();
    await page.fill('input[placeholder*="タスクのタイトル"]', '更新されたタイトル');
    await page.click('button:has-text("更新")');

    await expect(page.locator('text=更新されたタイトル')).toBeVisible();
    await expect(page.locator('text=編集テストタスク')).not.toBeVisible();
  });

  test('should update task description', async ({ page }) => {
    await page.locator('.task-item').getByTitle('編集').click();
    await page.fill('textarea[placeholder*="タスクの詳細"]', '更新された説明');
    await page.click('button:has-text("更新")');

    await expect(page.locator('text=更新された説明')).toBeVisible();
    await expect(page.locator('text=元の説明')).not.toBeVisible();
  });

  test('should update task priority', async ({ page }) => {
    await page.locator('.task-item').getByTitle('編集').click();
    await page.selectOption('select', 'low');
    await page.click('button:has-text("更新")');

    await expect(page.locator('.task-item').locator('.bg-green-100')).toBeVisible();
  });

  test('should update task due date', async ({ page }) => {
    await page.locator('.task-item').getByTitle('編集').click();
    await page.fill('input[type="date"]', '2024-12-25');
    await page.click('button:has-text("更新")');

    await expect(page.locator('.task-item')).toContainText('2024');
  });

  test('should cancel edit mode when cancel button is clicked', async ({ page }) => {
    await page.locator('.task-item').getByTitle('編集').click();
    await page.fill('input[placeholder*="タスクのタイトル"]', '変更しない');
    await page.click('button:has-text("キャンセル")');

    await expect(page.locator('h2')).toContainText('新しいタスクを作成');
    await expect(page.locator('text=変更しない')).not.toBeVisible();
    await expect(page.locator('text=編集テストタスク')).toBeVisible();
  });
});
