<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import api from './lib/api';
import { useTaskStore } from './stores/task';
import { useAuthStore } from './stores/auth';
import TaskForm from './components/TaskForm.vue';
import TaskList from './components/TaskList.vue';
import TaskFilter from './components/TaskFilter.vue';
import AdminTerminalSetup from './components/AdminTerminalSetup.vue';
import AdminTerminalPanel from './components/AdminTerminalPanel.vue';

const taskStore = useTaskStore();
const authStore = useAuthStore();
const editingTask = ref(null);

const isLoginMode = ref(true);
const loginForm = ref({ email: '', password: '' });
const registerForm = ref({ email: '', password: '' });

const currentUser = computed(() => authStore.user);
const isAdmin = computed(() => authStore.user?.is_admin);

const terminalConfig = ref(null);
const terminalLoading = ref(false);
const terminalError = ref('');
const terminalMessage = ref('');

const logExportForm = ref({ from: '', to: '' });
const logExportLoading = ref(false);
const logExportError = ref('');
const logExportMessage = ref('');

const terminalSaveHint = computed(() => {
  if (!terminalConfig.value) {
    return '初回はパスワード必須です。';
  }
  return terminalConfig.value.has_password
    ? 'パスワードは空欄のままでも更新できます。'
    : '初回はパスワード必須です。';
});

const loadTerminalConfig = async () => {
  if (!isAdmin.value) {
    return;
  }
  terminalLoading.value = true;
  terminalError.value = '';
  terminalMessage.value = '';
  try {
    const response = await api.get('/terminal/config');
    terminalConfig.value = response.data;
  } catch (error) {
    terminalError.value = error.response?.data?.error || '接続設定の取得に失敗しました。';
  } finally {
    terminalLoading.value = false;
  }
};

const saveTerminalConfig = async (payload) => {
  terminalLoading.value = true;
  terminalError.value = '';
  terminalMessage.value = '';
  try {
    const requestBody = {
      host: payload.host,
      port: payload.port,
      username: payload.username
    };
    if (payload.password_plain) {
      requestBody.password_plain = payload.password_plain;
    }

    const response = terminalConfig.value
      ? await api.put('/terminal/config', requestBody)
      : await api.post('/terminal/config', { ...requestBody, password_plain: payload.password_plain });

    terminalConfig.value = response.data;
    terminalMessage.value = '接続設定を保存しました。';
  } catch (error) {
    terminalError.value = error.response?.data?.error || '接続設定の保存に失敗しました。';
  } finally {
    terminalLoading.value = false;
  }
};

const toSqlDatetime = (value) => {
  if (!value) {
    return '';
  }
  const normalized = value.includes('T') ? value.replace('T', ' ') : value;
  if (normalized.length === 16) {
    return `${normalized}:00`;
  }
  return normalized;
};

const exportTerminalLogs = async () => {
  logExportError.value = '';
  logExportMessage.value = '';
  if (!logExportForm.value.from || !logExportForm.value.to) {
    logExportError.value = '期間を指定してください。';
    return;
  }

  logExportLoading.value = true;
  try {
    const from = toSqlDatetime(logExportForm.value.from);
    const to = toSqlDatetime(logExportForm.value.to);
    const response = await api.get('/terminal/logs/export', {
      params: { from, to },
      responseType: 'blob'
    });
    const contentDisposition = response.headers['content-disposition'] || '';
    const match = contentDisposition.match(/filename="?([^"]+)"?/);
    const filename = match ? match[1] : 'terminal-logs.jsonl';
    const url = URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    logExportMessage.value = 'ログファイルを生成しました。';
  } catch (error) {
    logExportError.value = error.response?.data?.error || 'ログ出力に失敗しました。';
  } finally {
    logExportLoading.value = false;
  }
};

const resetAdminState = () => {
  terminalConfig.value = null;
  terminalError.value = '';
  terminalMessage.value = '';
  logExportError.value = '';
  logExportMessage.value = '';
  logExportForm.value = { from: '', to: '' };
};

onMounted(async () => {
  await authStore.restore();
  if (authStore.user) {
    taskStore.fetchTasks();
  }
  if (authStore.user?.is_admin) {
    await loadTerminalConfig();
  }
});

watch(currentUser, (value) => {
  if (value?.is_admin) {
    loadTerminalConfig();
  } else {
    resetAdminState();
  }
});

const handleLogin = async () => {
  try {
    await authStore.login(loginForm.value.email, loginForm.value.password);
    loginForm.value = { email: '', password: '' };
    taskStore.fetchTasks();
    if (authStore.user?.is_admin) {
      await loadTerminalConfig();
    }
  } catch (error) {
    console.error('Login error:', error);
  }
};

const handleRegister = async () => {
  try {
    await authStore.register(registerForm.value.email, registerForm.value.password);
    registerForm.value = { email: '', password: '' };
    taskStore.fetchTasks();
    if (authStore.user?.is_admin) {
      await loadTerminalConfig();
    }
  } catch (error) {
    console.error('Register error:', error);
  }
};

const handleLogout = async () => {
  await authStore.logout();
  taskStore.tasks = [];
  resetAdminState();
};

const handleTaskSubmit = async (taskData) => {
  try {
    if (editingTask.value) {
      await taskStore.updateTask(editingTask.value.id, taskData);
      editingTask.value = null;
    } else {
      await taskStore.createTask(taskData);
    }
  } catch (error) {
    console.error('Error saving task:', error);
  }
};

const handleEditTask = (task) => {
  editingTask.value = task;
};

const handleCancelEdit = () => {
  editingTask.value = null;
};

const handleDeleteTask = async (id) => {
  if (confirm('このタスクを削除してもよろしいですか？')) {
    try {
      await taskStore.deleteTask(id);
    } catch (error) {
      console.error('Error deleting task:', error);
    }
  }
};

const handleToggleComplete = async (id) => {
  try {
    await taskStore.toggleTaskComplete(id);
  } catch (error) {
    console.error('Error toggling task:', error);
  }
};
</script>

<template>
  <div class="app-shell">
    <div class="page-wrap">
      <header class="page-header">
        <p class="page-subtitle">静かな余白に、今日のタスクを浮かべましょう。</p>
        <h1 class="page-title">タスク管理</h1>
      </header>

      <div v-if="!currentUser" class="auth-container">
        <div class="auth-tabs">
          <button
            :class="{ active: isLoginMode }"
            @click="isLoginMode = true"
          >
            ログイン
          </button>
          <button
            :class="{ active: !isLoginMode }"
            @click="isLoginMode = false"
          >
            登録
          </button>
        </div>

        <div class="auth-form">
          <form v-if="isLoginMode" @submit.prevent="handleLogin">
            <div class="form-group">
              <label for="login-email">メールアドレス</label>
              <input
                id="login-email"
                v-model="loginForm.email"
                type="email"
                placeholder="admin@example.com"
                :disabled="authStore.loading"
              />
            </div>
            <div class="form-group">
              <label for="login-password">パスワード</label>
              <input
                id="login-password"
                v-model="loginForm.password"
                type="password"
                placeholder="••••••••"
                :disabled="authStore.loading"
              />
            </div>
            <button type="submit" :disabled="authStore.loading">
              {{ authStore.loading ? 'ログイン中...' : 'ログイン' }}
            </button>
            <div v-if="authStore.error" class="alert">
              {{ authStore.error }}
            </div>
          </form>

          <form v-else @submit.prevent="handleRegister">
            <div class="form-group">
              <label for="register-email">メールアドレス</label>
              <input
                id="register-email"
                v-model="registerForm.email"
                type="email"
                placeholder="your@email.com"
                :disabled="authStore.loading"
              />
            </div>
            <div class="form-group">
              <label for="register-password">パスワード</label>
              <input
                id="register-password"
                v-model="registerForm.password"
                type="password"
                placeholder="••••••••"
                :disabled="authStore.loading"
              />
            </div>
            <button type="submit" :disabled="authStore.loading">
              {{ authStore.loading ? '登録中...' : '登録' }}
            </button>
            <div v-if="authStore.error" class="alert">
              {{ authStore.error }}
            </div>
          </form>
        </div>
      </div>

      <div v-else>
        <div class="user-info">
          <div class="user-block">
            <span>ようこそ、{{ currentUser.email }}</span>
            <span v-if="isAdmin" class="role-chip">管理者</span>
          </div>
          <button @click="handleLogout" class="logout-btn">ログアウト</button>
        </div>

        <section v-if="isAdmin" class="admin-section">
          <AdminTerminalSetup
            v-if="!terminalConfig"
            :config="terminalConfig"
            :loading="terminalLoading"
            :error="terminalError"
            :message="terminalMessage || terminalSaveHint"
            @save="saveTerminalConfig"
          />
          <div v-else class="admin-grid">
            <AdminTerminalSetup
              :config="terminalConfig"
              :loading="terminalLoading"
              :error="terminalError"
              :message="terminalMessage || terminalSaveHint"
              @save="saveTerminalConfig"
            />
            <AdminTerminalPanel
              :token="authStore.token"
              :config="terminalConfig"
            />
            <section class="sheet form-card" style="--delay: 140ms">
              <header class="panel-header">
                <div>
                  <p class="panel-caption">ログエクスポート</p>
                  <h2 class="sheet-title">操作ログの抽出</h2>
                </div>
              </header>

              <div class="form-row">
                <div class="form-field">
                  <label class="field-label">開始日時</label>
                  <input
                    v-model="logExportForm.from"
                    type="datetime-local"
                    class="field-input"
                  />
                </div>
                <div class="form-field">
                  <label class="field-label">終了日時</label>
                  <input
                    v-model="logExportForm.to"
                    type="datetime-local"
                    class="field-input"
                  />
                </div>
              </div>

              <div class="button-row">
                <button
                  class="button-primary"
                  :disabled="logExportLoading"
                  @click="exportTerminalLogs"
                >
                  {{ logExportLoading ? '生成中...' : 'JSONLを生成' }}
                </button>
              </div>

              <p v-if="logExportError" class="alert">{{ logExportError }}</p>
              <p v-if="logExportMessage" class="alert">{{ logExportMessage }}</p>
            </section>
          </div>
        </section>

        <TaskForm
          v-if="editingTask"
          :task="editingTask"
          @submit="handleTaskSubmit"
          @cancel="handleCancelEdit"
        />
        <TaskForm
          v-else
          @submit="handleTaskSubmit"
          @cancel="() => {}"
        />

        <TaskFilter
          :filters="taskStore.filters"
          @update:filters="(newFilters) => taskStore.filters = newFilters"
        />

        <section class="sheet list-card" style="--delay: 120ms">
          <div class="list-header">
            <div>
              <h2 class="sheet-title list-title">タスク一覧</h2>
              <p class="list-count">{{ taskStore.tasks.length }} 件</p>
            </div>
          </div>

          <TaskList
            :tasks="taskStore.tasks"
            :loading="taskStore.loading"
            @toggle="handleToggleComplete"
            @edit="handleEditTask"
            @delete="handleDeleteTask"
          />
        </section>

        <div v-if="taskStore.error" class="alert">
          {{ taskStore.error }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-container {
  max-width: 400px;
  margin: 0 auto;
  padding: 2rem;
}

.auth-tabs {
  display: flex;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.auth-tabs button {
  flex: 1;
  padding: 0.5rem 1rem;
  background: #f5f5f5;
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;
  font-size: 0.9rem;
}

.auth-tabs button.active {
  background: #000;
  color: #fff;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.auth-form .form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.auth-form label {
  font-size: 0.85rem;
  color: #666;
}

.auth-form input {
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 0.5rem;
  font-size: 1rem;
}

.auth-form button {
  padding: 0.75rem;
  background: #000;
  color: #fff;
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;
  font-size: 1rem;
}

.auth-form button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

  .user-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
    margin-bottom: 1.5rem;
    background: #f5f5f5;
    border-radius: 0.5rem;
  }

  .user-block {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .role-chip {
    padding: 0.2rem 0.6rem;
    border-radius: 999px;
    background: var(--accent-soft);
    color: var(--accent-strong);
    font-size: 0.75rem;
    font-weight: 600;
  }

  .admin-section {
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .admin-grid {
    display: grid;
    gap: 20px;
  }

  .panel-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .panel-caption {
    font-size: 0.82rem;
    color: var(--muted);
  }

  .logout-btn {
    padding: 0.5rem 1rem;
    background: transparent;
    color: #666;
    border: 1px solid #ddd;
    border-radius: 0.5rem;
    cursor: pointer;
  }

  .logout-btn:hover {
    background: #f0f0f0;
  }

  .alert {
    padding: 0.75rem 1rem;
    background: #fee;
    color: #c00;
    border-radius: 0.5rem;
    margin-top: 1rem;
    font-size: 0.9rem;
  }

  @media (min-width: 960px) {
    .admin-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      align-items: start;
    }

    .admin-grid > :nth-child(3) {
      grid-column: span 2;
    }
  }

</style>
