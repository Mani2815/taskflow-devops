const state = {
  tasks: [],
  counts: { total: 0, pending: 0, completed: 0 },
  currentFilter: 'all',
  loading: false
};

const elements = {
  appStatusBadge: document.getElementById('app-status-badge'),
  dbStatusBadge: document.getElementById('db-status-badge'),
  versionBadge: document.getElementById('version-badge'),
  totalCount: document.getElementById('total-count'),
  pendingCount: document.getElementById('pending-count'),
  completedCount: document.getElementById('completed-count'),
  feedbackBanner: document.getElementById('feedback-banner'),
  feedbackMessage: document.getElementById('feedback-message'),
  dismissBannerBtn: document.getElementById('dismiss-banner-btn'),
  formHeading: document.getElementById('form-heading'),
  taskForm: document.getElementById('task-form'),
  editingTaskId: document.getElementById('editing-task-id'),
  taskTitle: document.getElementById('task-title'),
  taskDescription: document.getElementById('task-description'),
  taskStatus: document.getElementById('task-status'),
  submitBtn: document.getElementById('submit-btn'),
  cancelEditBtn: document.getElementById('cancel-edit-btn'),
  refreshBtn: document.getElementById('refresh-btn'),
  loadingState: document.getElementById('loading-state'),
  emptyState: document.getElementById('empty-state'),
  taskList: document.getElementById('task-list'),
  taskListSubtitle: document.getElementById('task-list-subtitle'),
  filterButtons: document.querySelectorAll('.filter-btn')
};

function showBanner(message, type = 'success') {
  elements.feedbackMessage.textContent = message;
  elements.feedbackBanner.className = `banner banner-${type}`;
}

function hideBanner() {
  elements.feedbackBanner.className = 'banner hidden';
  elements.feedbackMessage.textContent = '';
}

function setLoading(isLoading) {
  state.loading = isLoading;
  elements.loadingState.classList.toggle('hidden', !isLoading);
  elements.refreshBtn.disabled = isLoading;
}

function formatDate(isoString) {
  if (!isoString) return 'N/A';
  const date = new Date(isoString);
  return Number.isNaN(date.getTime()) ? 'N/A' : date.toLocaleString();
}

function updateCountsUI(counts) {
  const safeCounts = counts || { total: 0, pending: 0, completed: 0 };
  elements.totalCount.textContent = String(safeCounts.total ?? 0);
  elements.pendingCount.textContent = String(safeCounts.pending ?? 0);
  elements.completedCount.textContent = String(safeCounts.completed ?? 0);
}

function setStatusPill(el, ok, label) {
  el.className = `status-pill ${ok ? 'status-ok' : 'status-error'}`;
  el.innerHTML = `<span class="dot"></span>${label}`;
}

async function fetchSystemStatus() {
  try {
    const [healthRes, readyRes, versionRes] = await Promise.all([
      fetch('/health'),
      fetch('/ready'),
      fetch('/version')
    ]);

    setStatusPill(
      elements.appStatusBadge,
      healthRes.ok,
      healthRes.ok ? 'App: Online' : 'App: Offline'
    );

    const readyData = await readyRes.json().catch(() => ({}));
    const dbConnected = readyRes.ok && readyData.status === 'ready';
    setStatusPill(
      elements.dbStatusBadge,
      dbConnected,
      dbConnected ? 'MongoDB: Connected' : 'MongoDB: Disconnected'
    );

    if (versionRes.ok) {
      const versionData = await versionRes.json();
      elements.versionBadge.textContent = `v${versionData.version || '1.0.0'}`;
    }
  } catch (_error) {
    setStatusPill(elements.appStatusBadge, false, 'App: Unreachable');
    setStatusPill(elements.dbStatusBadge, false, 'MongoDB: Unknown');
  }
}

function resetForm() {
  elements.editingTaskId.value = '';
  elements.taskForm.reset();
  elements.taskStatus.value = 'pending';
  elements.formHeading.textContent = 'Create New Task';
  elements.submitBtn.textContent = 'Add Task';
  elements.cancelEditBtn.classList.add('hidden');
}

function enterEditMode(task) {
  const id = task.id || task._id;
  elements.editingTaskId.value = id;
  elements.taskTitle.value = task.title || '';
  elements.taskDescription.value = task.description || '';
  elements.taskStatus.value = task.status || 'pending';
  elements.formHeading.textContent = 'Edit Task';
  elements.submitBtn.textContent = 'Update Task';
  elements.cancelEditBtn.classList.remove('hidden');
  elements.taskTitle.focus();
}

function renderTasks() {
  elements.taskList.innerHTML = '';

  if (state.loading && state.tasks.length === 0) {
    elements.emptyState.classList.add('hidden');
    return;
  }

  if (state.tasks.length === 0) {
    elements.emptyState.classList.remove('hidden');
    return;
  }

  elements.emptyState.classList.add('hidden');

  for (const task of state.tasks) {
    const taskId = task.id || task._id;
    const isCompleted = task.status === 'completed';

    const li = document.createElement('li');
    li.className = `task-card ${isCompleted ? 'completed' : 'pending'}`;

    const topDiv = document.createElement('div');
    topDiv.className = 'task-top';

    const titleEl = document.createElement('h3');
    titleEl.className = 'task-title';
    titleEl.textContent = task.title;

    const badge = document.createElement('span');
    badge.className = `task-status-badge ${isCompleted ? 'badge-completed' : 'badge-pending'}`;
    badge.textContent = task.status;

    topDiv.append(titleEl, badge);
    li.appendChild(topDiv);

    if (task.description) {
      const descEl = document.createElement('p');
      descEl.className = 'task-description';
      descEl.textContent = task.description;
      li.appendChild(descEl);
    }

    const metaDiv = document.createElement('div');
    metaDiv.className = 'task-meta';

    const timestamps = document.createElement('span');
    timestamps.className = 'task-timestamps';
    timestamps.textContent = `Created: ${formatDate(task.createdAt)} • Updated: ${formatDate(task.updatedAt)}`;

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'btn btn-secondary';
    toggleBtn.textContent = isCompleted ? 'Mark Pending' : 'Mark Completed';
    toggleBtn.addEventListener('click', () =>
      toggleTaskStatus(taskId, isCompleted ? 'pending' : 'completed')
    );

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-ghost';
    editBtn.textContent = 'Edit';
    editBtn.addEventListener('click', () => enterEditMode(task));

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn btn-danger';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => deleteTask(taskId));

    actions.append(toggleBtn, editBtn, deleteBtn);
    metaDiv.append(timestamps, actions);
    li.appendChild(metaDiv);

    elements.taskList.appendChild(li);
  }
}

async function fetchTasks() {
  setLoading(true);
  try {
    const query = state.currentFilter !== 'all' ? `?status=${encodeURIComponent(state.currentFilter)}` : '';
    const response = await fetch(`/api/tasks${query}`);
    const payload = await response.json();

    if (!response.ok || !payload.success) {
      throw new Error(payload.error || 'Failed to load tasks');
    }

    state.tasks = payload.data || [];
    state.counts = payload.counts || { total: 0, pending: 0, completed: 0 };
    updateCountsUI(state.counts);
  } catch (error) {
    showBanner(error.message || 'Unable to load tasks', 'error');
  } finally {
    setLoading(false);
    renderTasks();
  }
}

async function handleFormSubmit(event) {
  event.preventDefault();
  hideBanner();

  const title = elements.taskTitle.value.trim();
  const description = elements.taskDescription.value.trim();
  const status = elements.taskStatus.value;
  const editingId = elements.editingTaskId.value;

  if (!title) {
    showBanner('Please enter a task title.', 'error');
    elements.taskTitle.focus();
    return;
  }

  elements.submitBtn.disabled = true;
  const originalLabel = elements.submitBtn.textContent;
  elements.submitBtn.textContent = editingId ? 'Updating...' : 'Adding...';

  try {
    const url = editingId ? `/api/tasks/${editingId}` : '/api/tasks';
    const method = editingId ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description, status })
    });

    const payload = await response.json();
    if (!response.ok || !payload.success) {
      throw new Error(payload.error || 'Failed to save task');
    }

    showBanner(editingId ? 'Task updated successfully.' : 'Task created successfully.', 'success');
    resetForm();
    await fetchTasks();
  } catch (error) {
    showBanner(error.message || 'Could not save task', 'error');
  } finally {
    elements.submitBtn.disabled = false;
    if (elements.editingTaskId.value === editingId && editingId) {
      elements.submitBtn.textContent = originalLabel;
    } else if (!elements.editingTaskId.value) {
      elements.submitBtn.textContent = 'Add Task';
    }
  }
}

async function toggleTaskStatus(taskId, nextStatus) {
  hideBanner();
  try {
    const response = await fetch(`/api/tasks/${taskId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus })
    });

    const payload = await response.json();
    if (!response.ok || !payload.success) {
      throw new Error(payload.error || 'Failed to update task status');
    }

    showBanner(`Task marked as ${nextStatus}.`, 'success');
    await fetchTasks();
  } catch (error) {
    showBanner(error.message || 'Unable to update task status', 'error');
  }
}

async function deleteTask(taskId) {
  hideBanner();
  try {
    const response = await fetch(`/api/tasks/${taskId}`, {
      method: 'DELETE'
    });

    const payload = await response.json();
    if (!response.ok || !payload.success) {
      throw new Error(payload.error || 'Failed to delete task');
    }

    if (elements.editingTaskId.value === taskId) {
      resetForm();
    }

    showBanner('Task deleted successfully.', 'success');
    await fetchTasks();
  } catch (error) {
    showBanner(error.message || 'Unable to delete task', 'error');
  }
}

elements.taskForm.addEventListener('submit', handleFormSubmit);
elements.cancelEditBtn.addEventListener('click', resetForm);
elements.dismissBannerBtn.addEventListener('click', hideBanner);
elements.refreshBtn.addEventListener('click', () => {
  fetchSystemStatus();
  fetchTasks();
});

document.addEventListener('DOMContentLoaded', () => {
  fetchSystemStatus();
  fetchTasks();
});

function setActiveFilter(filterValue) {
  state.currentFilter = filterValue;
  elements.filterButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === filterValue);
  });

  if (elements.taskListSubtitle) {
    const labels = {
      all: 'All stored tasks in MongoDB',
      pending: 'Filtered: Pending tasks only',
      completed: 'Filtered: Completed tasks only'
    };
    elements.taskListSubtitle.textContent = labels[filterValue] || labels.all;
  }

  fetchTasks();
}

elements.filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    setActiveFilter(btn.dataset.filter || 'all');
  });
});
