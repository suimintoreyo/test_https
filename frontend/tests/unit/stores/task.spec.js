import { describe, it, expect, beforeEach, vi } from 'vitest';
import { setActivePinia, createPinia } from 'pinia';
import axios from 'axios';
import { useTaskStore } from '@/stores/task';

vi.mock('axios');

describe('useTaskStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
    vi.clearAllMocks();
  });

  describe('State', () => {
    it('initializes with empty state', () => {
      const store = useTaskStore();
      expect(store.tasks).toEqual([]);
      expect(store.loading).toBe(false);
      expect(store.error).toBe(null);
      expect(store.filters).toEqual({
        status: 'all',
        priority: 'all',
        dueDate: 'all'
      });
    });
  });

  describe('Getters', () => {
    it('returns filteredTasks as tasks', () => {
      const store = useTaskStore();
      const mockTasks = [
        { id: 1, title: 'Task 1', completed: 0 },
        { id: 2, title: 'Task 2', completed: 1 }
      ];
      store.tasks = mockTasks;

      expect(store.filteredTasks).toEqual(mockTasks);
    });

    it('filters completed tasks', () => {
      const store = useTaskStore();
      const mockTasks = [
        { id: 1, title: 'Task 1', completed: 0 },
        { id: 2, title: 'Task 2', completed: 1 },
        { id: 3, title: 'Task 3', completed: 1 }
      ];
      store.tasks = mockTasks;

      expect(store.completedTasks).toHaveLength(2);
      expect(store.completedTasks[0].title).toBe('Task 2');
    });

    it('filters pending tasks', () => {
      const store = useTaskStore();
      const mockTasks = [
        { id: 1, title: 'Task 1', completed: 0 },
        { id: 2, title: 'Task 2', completed: 1 },
        { id: 3, title: 'Task 3', completed: 0 }
      ];
      store.tasks = mockTasks;

      expect(store.pendingTasks).toHaveLength(2);
      expect(store.pendingTasks[0].title).toBe('Task 1');
    });

    it('filters overdue tasks', () => {
      const store = useTaskStore();
      const today = new Date().toISOString().split('T')[0];
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

      const mockTasks = [
        { id: 1, title: 'Overdue Task', completed: 0, due_date: yesterday },
        { id: 2, title: 'Today Task', completed: 0, due_date: today },
        { id: 3, title: 'Upcoming Task', completed: 0, due_date: tomorrow },
        { id: 4, title: 'Completed Task', completed: 1, due_date: yesterday },
        { id: 5, title: 'No Due Date Task', completed: 0, due_date: null }
      ];
      store.tasks = mockTasks;

      expect(store.overdueTasks).toHaveLength(1);
      expect(store.overdueTasks[0].title).toBe('Overdue Task');
    });
  });

  describe('Actions - fetchTasks', () => {
    it('fetches tasks successfully', async () => {
      const mockTasks = [
        { id: 1, title: 'Task 1', completed: 0 },
        { id: 2, title: 'Task 2', completed: 1 }
      ];
      axios.get.mockResolvedValue({ data: mockTasks });

      const store = useTaskStore();
      await store.fetchTasks();

      expect(axios.get).toHaveBeenCalledWith('http://localhost:3001/api/tasks', {
        params: store.filters
      });
      expect(store.tasks).toEqual(mockTasks);
      expect(store.loading).toBe(false);
      expect(store.error).toBe(null);
    });

    it('sets loading to true while fetching', async () => {
      axios.get.mockImplementation(() => new Promise(resolve => {
        const store = useTaskStore();
        expect(store.loading).toBe(true);
        setTimeout(() => resolve({ data: [] }), 100);
      }));

      const store = useTaskStore();
      await store.fetchTasks();

      expect(store.loading).toBe(false);
    });

    it('handles fetch errors', async () => {
      const error = new Error('Network error');
      axios.get.mockRejectedValue(error);

      const store = useTaskStore();
      await store.fetchTasks();

      expect(store.error).toBe('Failed to fetch tasks');
      expect(store.tasks).toEqual([]);
      expect(store.loading).toBe(false);
    });
  });

  describe('Actions - createTask', () => {
    it('creates task successfully', async () => {
      const newTask = { id: 1, title: 'New Task', completed: 0 };
      axios.post.mockResolvedValue({ data: newTask });

      const store = useTaskStore();
      await store.createTask(newTask);

      expect(axios.post).toHaveBeenCalledWith('http://localhost:3001/api/tasks', newTask);
      expect(store.tasks[0]).toEqual(newTask);
    });

    it('adds new task to beginning of tasks array', async () => {
      const newTask = { id: 3, title: 'New Task', completed: 0 };
      axios.post.mockResolvedValue({ data: newTask });

      const store = useTaskStore();
      store.tasks = [
        { id: 1, title: 'Task 1', completed: 0 },
        { id: 2, title: 'Task 2', completed: 1 }
      ];

      await store.createTask(newTask);

      expect(store.tasks[0]).toEqual(newTask);
      expect(store.tasks).toHaveLength(3);
    });

    it('handles creation errors', async () => {
      const error = new Error('Creation failed');
      axios.post.mockRejectedValue(error);

      const store = useTaskStore();
      await expect(store.createTask({})).rejects.toThrow();

      expect(store.error).toBe('Failed to create task');
    });
  });

  describe('Actions - updateTask', () => {
    it('updates task successfully', async () => {
      const updatedTask = { id: 1, title: 'Updated Task', completed: 0 };
      axios.put.mockResolvedValue({ data: updatedTask });

      const store = useTaskStore();
      store.tasks = [
        { id: 1, title: 'Original Task', completed: 0 },
        { id: 2, title: 'Task 2', completed: 1 }
      ];

      await store.updateTask(1, updatedTask);

      expect(axios.put).toHaveBeenCalledWith('http://localhost:3001/api/tasks/1', updatedTask);
      expect(store.tasks[0]).toEqual(updatedTask);
    });

    it('does not modify other tasks', async () => {
      const updatedTask = { id: 1, title: 'Updated Task', completed: 0 };
      axios.put.mockResolvedValue({ data: updatedTask });

      const store = useTaskStore();
      const originalTask2 = { id: 2, title: 'Task 2', completed: 1 };
      store.tasks = [
        { id: 1, title: 'Original Task', completed: 0 },
        { ...originalTask2 }
      ];

      await store.updateTask(1, updatedTask);

      expect(store.tasks[1]).toEqual(originalTask2);
    });

    it('handles update errors', async () => {
      const error = new Error('Update failed');
      axios.put.mockRejectedValue(error);

      const store = useTaskStore();
      await expect(store.updateTask(1, {})).rejects.toThrow();

      expect(store.error).toBe('Failed to update task');
    });
  });

  describe('Actions - deleteTask', () => {
    it('deletes task successfully', async () => {
      axios.delete.mockResolvedValue();

      const store = useTaskStore();
      store.tasks = [
        { id: 1, title: 'Task 1', completed: 0 },
        { id: 2, title: 'Task 2', completed: 1 }
      ];

      await store.deleteTask(1);

      expect(axios.delete).toHaveBeenCalledWith('http://localhost:3001/api/tasks/1');
      expect(store.tasks).toHaveLength(1);
      expect(store.tasks[0].id).toBe(2);
    });

    it('handles delete errors', async () => {
      const error = new Error('Delete failed');
      axios.delete.mockRejectedValue(error);

      const store = useTaskStore();
      await expect(store.deleteTask(1)).rejects.toThrow();

      expect(store.error).toBe('Failed to delete task');
    });
  });

  describe('Actions - toggleTaskComplete', () => {
    it('toggles task completion successfully', async () => {
      const toggledTask = { id: 1, title: 'Task 1', completed: 1 };
      axios.patch.mockResolvedValue({ data: toggledTask });

      const store = useTaskStore();
      store.tasks = [
        { id: 1, title: 'Task 1', completed: 0 },
        { id: 2, title: 'Task 2', completed: 1 }
      ];

      await store.toggleTaskComplete(1);

      expect(axios.patch).toHaveBeenCalledWith('http://localhost:3001/api/tasks/1/toggle');
      expect(store.tasks[0].completed).toBe(1);
    });

    it('handles toggle errors', async () => {
      const error = new Error('Toggle failed');
      axios.patch.mockRejectedValue(error);

      const store = useTaskStore();
      await expect(store.toggleTaskComplete(1)).rejects.toThrow();

      expect(store.error).toBe('Failed to toggle task');
    });
  });

  describe('Actions - setFilter', () => {
    it('sets filter value and fetches tasks', async () => {
      axios.get.mockResolvedValue({ data: [] });

      const store = useTaskStore();
      store.fetchTasks = vi.fn().mockResolvedValue();

      await store.setFilter('status', 'completed');

      expect(store.filters.status).toBe('completed');
      expect(store.fetchTasks).toHaveBeenCalled();
    });

    it('preserves other filter values', async () => {
      axios.get.mockResolvedValue({ data: [] });

      const store = useTaskStore();
      store.filters = { status: 'all', priority: 'high', dueDate: 'today' };
      store.fetchTasks = vi.fn().mockResolvedValue();

      await store.setFilter('status', 'completed');

      expect(store.filters).toEqual({
        status: 'completed',
        priority: 'high',
        dueDate: 'today'
      });
    });
  });
});
