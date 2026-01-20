import { test, expect } from '@playwright/test';

test.describe('Task Deletion', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    
    await page.fill('input[placeholder*="タスクのタイトル"]', '削除テストタスク');
    await page.click('button:has-text("作成")');
    await expect(page.locator('text=削除テストタスク')).toBeVisible();
  });

  test('should show confirmation dialog when delete button is clicked', async ({ page, context }) => {
    context.on('dialog', dialog => {
      expect(dialog.message()).toBe('このタスクを削除してもよろしいですか？');
      dialog.accept();
    });

    await page.locator('.task-item').getByTitle('削除').click();
  });

  test('should delete task when confirmed', async ({ page, context }) => {
    context.on('dialog', dialog => {
      dialog.accept();
    });

    await page.locator('.task-item').getByTitle('削除').click();
    await expect(page.locator('text=削除テストタスク')).not.toBeVisible();
  });

  test('should not delete task when cancelled', async ({ page, context }) => {
    context.on('dialog', dialog => {
      dialog.dismiss();
    });

    await page.locator('.task-item').getByTitle('削除').click();
    await expect(page.locator('text=削除テストタスク')).toBeVisible();
  });

  test('should remove task from list after deletion', async ({ page, context }) => {
    await page.fill('input[placeholder*="タスクのタイトル"]', '2番目のタスク');
    await page.click('button:has-text("作成")');

    context.on('dialog', dialog => dialog.accept());

    const taskItemsBefore = await page.locator('.task-item').count();
    await page.locator('.task-item').first().getByTitle('削除').click();

    const taskItemsAfter = await page.locator('.task-item').count();
    expect(taskItemsAfter).toBe(taskItemsBefore - 1);
  });
});
