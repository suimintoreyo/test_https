import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import TaskFilter from '@/components/TaskFilter.vue';

describe('TaskFilter.vue', () => {
  const mockFilters = {
    status: 'all',
    priority: 'all',
    dueDate: 'all'
  };

  it('renders filter component', () => {
    const wrapper = mount(TaskFilter, {
      props: { filters: mockFilters }
    });
    expect(wrapper.text()).toContain('フィルター');
  });

  it('renders status select with correct options', () => {
    const wrapper = mount(TaskFilter, {
      props: { filters: mockFilters }
    });
    const statusSelect = wrapper.find('select:nth-of-type(1)');
    expect(statusSelect.exists()).toBe(true);
    const options = statusSelect.findAll('option');
    expect(options).toHaveLength(3);
    expect(options[0].text()).toBe('すべて');
    expect(options[1].text()).toBe('未完了');
    expect(options[2].text()).toBe('完了済み');
  });

  it('renders priority select with correct options', () => {
    const wrapper = mount(TaskFilter, {
      props: { filters: mockFilters }
    });
    const allSelects = wrapper.findAll('select');
    expect(allSelects).toHaveLength(3);
    
    const prioritySelect = allSelects[1];
    expect(prioritySelect.exists()).toBe(true);
    const options = prioritySelect.findAll('option');
    expect(options).toHaveLength(4);
    expect(options[0].text()).toBe('すべて');
    expect(options[1].text()).toBe('高');
    expect(options[2].text()).toBe('中');
    expect(options[3].text()).toBe('低');
  });

  it('renders due date select with correct options', () => {
    const wrapper = mount(TaskFilter, {
      props: { filters: mockFilters }
    });
    const allSelects = wrapper.findAll('select');
    expect(allSelects).toHaveLength(3);
    
    const dueDateSelect = allSelects[2];
    expect(dueDateSelect.exists()).toBe(true);
    const options = dueDateSelect.findAll('option');
    expect(options).toHaveLength(4);
    expect(options[0].text()).toBe('すべて');
    expect(options[1].text()).toBe('期限切れ');
    expect(options[2].text()).toBe('今日');
    expect(options[3].text()).toBe('今後');
  });

  it('emits update:filters when status is changed', async () => {
    const wrapper = mount(TaskFilter, {
      props: { filters: mockFilters }
    });
    const statusSelect = wrapper.find('select:nth-of-type(1)');
    await statusSelect.setValue('completed');

    expect(wrapper.emitted('update:filters')).toBeTruthy();
    expect(wrapper.emitted('update:filters')[0][0]).toEqual({
      status: 'completed',
      priority: 'all',
      dueDate: 'all'
    });
  });

  it('emits update:filters when priority is changed', async () => {
    const wrapper = mount(TaskFilter, {
      props: { filters: mockFilters }
    });
    const allSelects = wrapper.findAll('select');
    const prioritySelect = allSelects[1];
    await prioritySelect.setValue('high');

    expect(wrapper.emitted('update:filters')).toBeTruthy();
    expect(wrapper.emitted('update:filters')[0][0]).toEqual({
      status: 'all',
      priority: 'high',
      dueDate: 'all'
    });
  });

  it('emits update:filters when due date is changed', async () => {
    const wrapper = mount(TaskFilter, {
      props: { filters: mockFilters }
    });
    const allSelects = wrapper.findAll('select');
    const dueDateSelect = allSelects[2];
    await dueDateSelect.setValue('today');

    expect(wrapper.emitted('update:filters')).toBeTruthy();
    expect(wrapper.emitted('update:filters')[0][0]).toEqual({
      status: 'all',
      priority: 'all',
      dueDate: 'today'
    });
  });

  it('displays correct status value', () => {
    const wrapper = mount(TaskFilter, {
      props: { filters: { ...mockFilters, status: 'pending' } }
    });
    const allSelects = wrapper.findAll('select');
    const statusSelect = allSelects[0];
    expect(statusSelect.element.value).toBe('pending');
  });

  it('displays correct priority value', () => {
    const wrapper = mount(TaskFilter, {
      props: { filters: { ...mockFilters, priority: 'high' } }
    });
    const allSelects = wrapper.findAll('select');
    const prioritySelect = allSelects[1];
    expect(prioritySelect.element.value).toBe('high');
  });

  it('displays correct due date value', () => {
    const wrapper = mount(TaskFilter, {
      props: { filters: { ...mockFilters, dueDate: 'overdue' } }
    });
    const allSelects = wrapper.findAll('select');
    const dueDateSelect = allSelects[2];
    expect(dueDateSelect.element.value).toBe('overdue');
  });

  it('preserves other filter values when changing one filter', async () => {
    const wrapper = mount(TaskFilter, {
      props: { filters: { ...mockFilters, priority: 'high', dueDate: 'today' } }
    });
    const statusSelect = wrapper.find('select:nth-of-type(1)');
    await statusSelect.setValue('completed');

    expect(wrapper.emitted('update:filters')[0][0]).toEqual({
      status: 'completed',
      priority: 'high',
      dueDate: 'today'
    });
  });
});
