import { describe, it, expect, vi } from 'vitest';
import { mount } from '@vue/test-utils';
import TaskList from '@/components/TaskList.vue';
import TaskItem from '@/components/TaskItem.vue';

vi.mock('@/components/TaskItem.vue', () => ({
  default: {
    name: 'TaskItem',
    props: ['task'],
    emits: ['toggle', 'edit', 'delete'],
    template: '<div class="mock-task-item" @click="$emit(\'toggle\', task.id)">{{ task.title }}</div>'
  }
}));

describe('TaskList.vue', () => {
  const mockTasks = [
    {
      id: 1,
      title: 'Task 1',
      description: 'Description 1',
      priority: 'high',
      due_date: '2024-01-20',
      completed: 0
    },
    {
      id: 2,
      title: 'Task 2',
      description: 'Description 2',
      priority: 'medium',
      due_date: '2024-01-25',
      completed: 1
    }
  ];

  it('renders loading state when loading is true', () => {
    const wrapper = mount(TaskList, {
      props: {
        tasks: [],
        loading: true
      }
    });
    expect(wrapper.text()).toContain('読み込み中...');
    expect(wrapper.find('.animate-spin').exists()).toBe(true);
  });

  it('renders empty state when tasks array is empty and not loading', () => {
    const wrapper = mount(TaskList, {
      props: {
        tasks: [],
        loading: false
      }
    });
    expect(wrapper.text()).toContain('タスクがありません');
    expect(wrapper.find('svg').exists()).toBe(true);
  });

  it('renders task items when tasks are provided', () => {
    const wrapper = mount(TaskList, {
      props: {
        tasks: mockTasks,
        loading: false
      }
    });
    const taskItems = wrapper.findAllComponents({ name: 'TaskItem' });
    expect(taskItems).toHaveLength(2);
  });

  it('passes correct task props to TaskItem components', () => {
    const wrapper = mount(TaskList, {
      props: {
        tasks: mockTasks,
        loading: false
      }
    });
    const taskItems = wrapper.findAllComponents({ name: 'TaskItem' });
    expect(taskItems[0].props('task')).toEqual(mockTasks[0]);
    expect(taskItems[1].props('task')).toEqual(mockTasks[1]);
  });

  it('emits toggle event from TaskItem', async () => {
    const wrapper = mount(TaskList, {
      props: {
        tasks: mockTasks,
        loading: false
      }
    });
    const taskItems = wrapper.findAllComponents({ name: 'TaskItem' });
    await taskItems[0].vm.$emit('toggle', 1);

    expect(wrapper.emitted('toggle')).toBeTruthy();
    expect(wrapper.emitted('toggle')[0]).toEqual([1]);
  });

  it('emits edit event from TaskItem', async () => {
    const wrapper = mount(TaskList, {
      props: {
        tasks: mockTasks,
        loading: false
      }
    });
    const taskItems = wrapper.findAllComponents({ name: 'TaskItem' });
    await taskItems[0].vm.$emit('edit', mockTasks[0]);

    expect(wrapper.emitted('edit')).toBeTruthy();
    expect(wrapper.emitted('edit')[0]).toEqual([mockTasks[0]]);
  });

  it('emits delete event from TaskItem', async () => {
    const wrapper = mount(TaskList, {
      props: {
        tasks: mockTasks,
        loading: false
      }
    });
    const taskItems = wrapper.findAllComponents({ name: 'TaskItem' });
    await taskItems[0].vm.$emit('delete', 1);

    expect(wrapper.emitted('delete')).toBeTruthy();
    expect(wrapper.emitted('delete')[0]).toEqual([1]);
  });

  it('does not render tasks when loading is true', () => {
    const wrapper = mount(TaskList, {
      props: {
        tasks: mockTasks,
        loading: true
      }
    });
    expect(wrapper.text()).toContain('読み込み中...');
    expect(wrapper.text()).not.toContain('Task 1');
  });

  it('does not render empty state when tasks exist', () => {
    const wrapper = mount(TaskList, {
      props: {
        tasks: mockTasks,
        loading: false
      }
    });
    expect(wrapper.text()).not.toContain('タスクがありません');
    expect(wrapper.text()).toContain('Task 1');
  });

  it('renders tasks in correct order', () => {
    const wrapper = mount(TaskList, {
      props: {
        tasks: mockTasks,
        loading: false
      }
    });
    const taskItems = wrapper.findAllComponents({ name: 'TaskItem' });
    expect(taskItems[0].props('task').title).toBe('Task 1');
    expect(taskItems[1].props('task').title).toBe('Task 2');
  });
});
