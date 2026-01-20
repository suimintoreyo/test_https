import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import TaskItem from '@/components/TaskItem.vue';

describe('TaskItem.vue', () => {
  const mockTask = {
    id: 1,
    title: 'Test Task',
    description: 'Test Description',
    priority: 'high',
    due_date: '2024-01-20',
    completed: 0,
    created_at: '2024-01-15 10:00:00',
    updated_at: '2024-01-15 10:00:00'
  };

  it('renders task title', () => {
    const wrapper = mount(TaskItem, {
      props: { task: mockTask }
    });
    expect(wrapper.text()).toContain('Test Task');
  });

  it('renders task description', () => {
    const wrapper = mount(TaskItem, {
      props: { task: mockTask }
    });
    expect(wrapper.text()).toContain('Test Description');
  });

  it('does not render description when empty', () => {
    const wrapper = mount(TaskItem, {
      props: {
        task: { ...mockTask, description: null }
      }
    });
    expect(wrapper.text()).not.toContain('Description');
  });

  it('renders priority badge with correct color', () => {
    const wrapper = mount(TaskItem, {
      props: { task: mockTask }
    });
    const badge = wrapper.find('.bg-red-100');
    expect(badge.exists()).toBe(true);
    expect(badge.text()).toContain('high');
  });

  it('renders medium priority with correct color', () => {
    const wrapper = mount(TaskItem, {
      props: { task: { ...mockTask, priority: 'medium' } }
    });
    const badge = wrapper.find('.bg-yellow-100');
    expect(badge.exists()).toBe(true);
    expect(badge.text()).toContain('medium');
  });

  it('renders low priority with correct color', () => {
    const wrapper = mount(TaskItem, {
      props: { task: { ...mockTask, priority: 'low' } }
    });
    const badge = wrapper.find('.bg-green-100');
    expect(badge.exists()).toBe(true);
    expect(badge.text()).toContain('low');
  });

  it('renders due date', () => {
    const wrapper = mount(TaskItem, {
      props: { task: mockTask }
    });
    expect(wrapper.text()).toContain('2024');
  });

  it('does not render due date when null', () => {
    const wrapper = mount(TaskItem, {
      props: {
        task: { ...mockTask, due_date: null }
      }
    });
    expect(wrapper.text()).not.toMatch(/\d{4}/);
  });

  it('applies completed styles when task is completed', () => {
    const wrapper = mount(TaskItem, {
      props: {
        task: { ...mockTask, completed: 1 }
      }
    });
    expect(wrapper.find('.bg-gray-50').exists()).toBe(true);
    expect(wrapper.find('.opacity-75').exists()).toBe(true);
  });

  it('does not apply completed styles when task is not completed', () => {
    const wrapper = mount(TaskItem, {
      props: { task: mockTask }
    });
    expect(wrapper.find('.bg-gray-50').exists()).toBe(false);
    expect(wrapper.find('.opacity-75').exists()).toBe(false);
  });

  it('emits toggle event when checkbox is clicked', async () => {
    const wrapper = mount(TaskItem, {
      props: { task: mockTask }
    });
    await wrapper.find('button').trigger('click');
    expect(wrapper.emitted('toggle')).toBeTruthy();
    expect(wrapper.emitted('toggle')[0]).toEqual([1]);
  });

  it('emits edit event when edit button is clicked', async () => {
    const wrapper = mount(TaskItem, {
      props: { task: mockTask }
    });
    const editButtons = wrapper.findAll('button');
    await editButtons[editButtons.length - 2].trigger('click');
    expect(wrapper.emitted('edit')).toBeTruthy();
    expect(wrapper.emitted('edit')[0]).toEqual([mockTask]);
  });

  it('emits delete event when delete button is clicked', async () => {
    const wrapper = mount(TaskItem, {
      props: { task: mockTask }
    });
    const deleteButton = wrapper.findAll('button').pop();
    await deleteButton.trigger('click');
    expect(wrapper.emitted('delete')).toBeTruthy();
    expect(wrapper.emitted('delete')[0]).toEqual([1]);
  });

  it('shows checkmark when task is completed', () => {
    const wrapper = mount(TaskItem, {
      props: {
        task: { ...mockTask, completed: 1 }
      }
    });
    const firstButton = wrapper.find('button');
    expect(firstButton.find('svg').exists()).toBe(true);
  });

  it('does not show checkmark when task is not completed', () => {
    const wrapper = mount(TaskItem, {
      props: { task: mockTask }
    });
    const firstButton = wrapper.find('button');
    expect(firstButton.find('svg').exists()).toBe(false);
  });
});
