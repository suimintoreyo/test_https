import { test, expect } from '@playwright/test';

test.describe('Task Completion', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    
    await page.fill('input[placeholder*="タスクのタイトル"]', '完了テストタスク');
    await page.click('button:has-text("作成")');
    await expect(page.locator('text=完了テストタスク')).toBeVisible();
  });

  test('should toggle task completion when checkbox is clicked', async ({ page }) => {
    const taskItem = page.locator('.task-item').first();
    await taskItem.locator('button').first().click();

    await expect(taskItem).toHaveClass(/bg-gray-50/);
    await expect(taskItem).toHaveClass(/opacity-75/);

    await taskItem.locator('button').first().click();
    await expect(taskItem).not.toHaveClass(/bg-gray-50/);
  });

  test('should show checkmark when task is completed', async ({ page }) => {
    const taskItem = page.locator('.task-item').first();
    await taskItem.locator('button').first().click();

    await expect(taskItem.locator('svg')).toBeVisible();
  });

  test('should hide checkmark when task is uncompleted', async ({ page }) => {
    const taskItem = page.locator('.task-item').first();
    await taskItem.locator('button').first().click();
    await taskItem.locator('button').first().click();

    await expect(taskItem.locator('svg')).not.toBeVisible();
  });

  test('should apply strikethrough to completed task title', async ({ page }) => {
    const taskItem = page.locator('.task-item').first();
    await taskItem.locator('button').first().click();

    await expect(taskItem.locator('h3')).toHaveClass(/line-through/);
    await expect(taskItem.locator('h3')).toHaveClass(/text-gray-500/);
  });

  test('should not apply strikethrough to uncompleted task title', async ({ page }) => {
    const taskItem = page.locator('.task-item').first();
    await taskItem.locator('button').first().click();
    await taskItem.locator('button').first().click();

    await expect(taskItem.locator('h3')).not.toHaveClass(/line-through/);
  });

  test('should toggle completion status correctly', async ({ page }) => {
    const taskItem = page.locator('.task-item').first();
    const initialStatus = await taskItem.locator('button').first().isVisible();

    await taskItem.locator('button').first().click();
    const completedStatus = await taskItem.locator('svg').isVisible();
    expect(completedStatus).toBe(true);

    await taskItem.locator('button').first().click();
    const uncompletedStatus = await taskItem.locator('svg').isVisible();
    expect(uncompletedStatus).toBe(false);
  });
});
