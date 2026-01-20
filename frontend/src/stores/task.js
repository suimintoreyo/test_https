import { defineStore } from 'pinia';
import api from '../lib/api';

export const useTaskStore = defineStore('task', {
  state: () => ({
    tasks: [],
    loading: false,
    error: null,
    filters: {
      status: 'all',
      priority: 'all',
      dueDate: 'all'
    }
  }),

  getters: {
    filteredTasks: (state) => {
      return state.tasks;
    },
    completedTasks: (state) => state.tasks.filter(task => task.completed),
    pendingTasks: (state) => state.tasks.filter(task => !task.completed),
    overdueTasks: (state) => {
      const today = new Date().toISOString().split('T')[0];
      return state.tasks.filter(task => !task.completed && task.due_date && task.due_date < today);
    }
  },

  actions: {
    async fetchTasks() {
      this.loading = true;
      this.error = null;
      try {
        const response = await api.get('/tasks', {
          params: this.filters
        });
        this.tasks = response.data;
      } catch (error) {
        this.error = error.response?.data?.error || 'Failed to fetch tasks';
        console.error('Error fetching tasks:', error);
      } finally {
        this.loading = false;
      }
    },

    async createTask(taskData) {
      try {
        const response = await api.post('/tasks', taskData);
        this.tasks.unshift(response.data);
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.error || 'Failed to create task';
        console.error('Error creating task:', error);
        throw error;
      }
    },

    async updateTask(id, taskData) {
      try {
        const response = await api.put(`/tasks/${id}`, taskData);
        const index = this.tasks.findIndex(task => task.id === id);
        if (index !== -1) {
          this.tasks[index] = response.data;
        }
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.error || 'Failed to update task';
        console.error('Error updating task:', error);
        throw error;
      }
    },

    async deleteTask(id) {
      try {
        await api.delete(`/tasks/${id}`);
        this.tasks = this.tasks.filter(task => task.id !== id);
      } catch (error) {
        this.error = error.response?.data?.error || 'Failed to delete task';
        console.error('Error deleting task:', error);
        throw error;
      }
    },

    async toggleTaskComplete(id) {
      try {
        const response = await api.patch(`/tasks/${id}/toggle`);
        const index = this.tasks.findIndex(task => task.id === id);
        if (index !== -1) {
          this.tasks[index] = response.data;
        }
        return response.data;
      } catch (error) {
        this.error = error.response?.data?.error || 'Failed to toggle task';
        console.error('Error toggling task:', error);
        throw error;
      }
    },

    setFilter(filterType, value) {
      this.filters[filterType] = value;
      this.fetchTasks();
    }
  }
});
