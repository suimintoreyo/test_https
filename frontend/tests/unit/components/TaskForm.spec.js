import { describe, it, expect, vi, beforeEach } from 'vitest';
import { mount } from '@vue/test-utils';
import TaskForm from '@/components/TaskForm.vue';

describe('TaskForm.vue', () => {
  const mockTask = {
    id: 1,
    title: 'Edit Task',
    description: 'Edit Description',
    priority: 'high',
    due_date: '2024-01-20',
    completed: 0
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders create form when no task is provided', () => {
    const wrapper = mount(TaskForm, {
      props: { task: null }
    });
    expect(wrapper.text()).toContain('新しいタスクを作成');
  });

  it('renders edit form when task is provided', () => {
    const wrapper = mount(TaskForm, {
      props: { task: mockTask }
    });
    expect(wrapper.text()).toContain('タスクを編集');
  });

  it('emits submit event with form data when submitted', async () => {
    const wrapper = mount(TaskForm, {
      props: { task: null }
    });

    await wrapper.find('input[type="text"]').setValue('New Task');
    await wrapper.find('textarea').setValue('New Description');
    await wrapper.find('select').setValue('high');
    await wrapper.find('input[type="date"]').setValue('2024-01-25');

    await wrapper.find('form').trigger('submit');

    expect(wrapper.emitted('submit')).toBeTruthy();
    expect(wrapper.emitted('submit')[0][0]).toEqual({
      title: 'New Task',
      description: 'New Description',
      priority: 'high',
      due_date: '2024-01-25'
    });
  });

  it('does not emit submit when title is empty', async () => {
    const wrapper = mount(TaskForm, {
      props: { task: null }
    });

    await wrapper.find('form').trigger('submit');

    expect(wrapper.emitted('submit')).toBeFalsy();
  });

  it('shows alert when title is empty', async () => {
    const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});
    const wrapper = mount(TaskForm, {
      props: { task: null }
    });

    await wrapper.find('form').trigger('submit');

    expect(alertSpy).toHaveBeenCalledWith('タイトルを入力してください');
    alertSpy.mockRestore();
  });

  it('populates form fields when editing task', () => {
    const wrapper = mount(TaskForm, {
      props: { task: mockTask }
    });

    const titleInput = wrapper.find('input[type="text"]');
    const descriptionInput = wrapper.find('textarea');
    const prioritySelect = wrapper.find('select');
    const dueDateInput = wrapper.find('input[type="date"]');

    expect(titleInput.element.value).toBe('Edit Task');
    expect(descriptionInput.element.value).toBe('Edit Description');
    expect(prioritySelect.element.value).toBe('high');
    expect(dueDateInput.element.value).toBe('2024-01-20');
  });

  it('resets form after submit', async () => {
    const wrapper = mount(TaskForm, {
      props: { task: null }
    });

    await wrapper.find('input[type="text"]').setValue('Test Task');
    await wrapper.find('form').trigger('submit');

    const titleInput = wrapper.find('input[type="text"]');
    expect(titleInput.element.value).toBe('');
  });

  it('emits cancel event when cancel button is clicked in edit mode', async () => {
    const wrapper = mount(TaskForm, {
      props: { task: mockTask }
    });

    const cancelButton = wrapper.findAll('button').find(btn => btn.text() === 'キャンセル');
    await cancelButton.trigger('click');

    expect(wrapper.emitted('cancel')).toBeTruthy();
  });

  it('does not show cancel button in create mode', () => {
    const wrapper = mount(TaskForm, {
      props: { task: null }
    });

    const cancelButton = wrapper.findAll('button').find(btn => btn.text() === 'キャンセル');
    expect(cancelButton).toBeUndefined();
  });

  it('shows cancel button in edit mode', () => {
    const wrapper = mount(TaskForm, {
      props: { task: mockTask }
    });

    const cancelButton = wrapper.findAll('button').find(btn => btn.text() === 'キャンセル');
    expect(cancelButton).toBeDefined();
  });

  it('creates task with minimal required fields', async () => {
    const wrapper = mount(TaskForm, {
      props: { task: null }
    });

    await wrapper.find('input[type="text"]').setValue('Minimal Task');
    await wrapper.find('form').trigger('submit');

    expect(wrapper.emitted('submit')).toBeTruthy();
    expect(wrapper.emitted('submit')[0][0]).toEqual({
      title: 'Minimal Task',
      description: '',
      priority: 'medium',
      due_date: ''
    });
  });

  it('handles null description when editing', () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: { ...mockTask, description: null }
      }
    });

    const descriptionInput = wrapper.find('textarea');
    expect(descriptionInput.element.value).toBe('');
  });

  it('handles null due_date when editing', () => {
    const wrapper = mount(TaskForm, {
      props: {
        task: { ...mockTask, due_date: null }
      }
    });

    const dueDateInput = wrapper.find('input[type="date"]');
    expect(dueDateInput.element.value).toBe('');
  });
});
