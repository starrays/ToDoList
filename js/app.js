(() => {
  const PRIORITY_LABELS = {
    low: 'Rendah',
    medium: 'Sedang',
    high: 'Tinggi'
  };

  const mobileViewportQuery = window.matchMedia('(max-width: 480px)');
  const touchDeviceQuery = window.matchMedia('(pointer: coarse)');
  const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  let tasks = TaskStorage.getTasks();
  let currentFilter = 'all';
  let searchQuery = '';
  let lastFocusedElement = null;

  const currentDateEl = document.getElementById('current-date');
  const themeToggleBtn = document.getElementById('theme-toggle');
  const themeIconEl = document.getElementById('theme-icon');
  const themeLabelEl = document.getElementById('theme-label');

  const statTotalEl = document.getElementById('stat-total');
  const statActiveEl = document.getElementById('stat-active');
  const statCompletedEl = document.getElementById('stat-completed');

  const taskForm = document.getElementById('task-form');
  const taskInput = document.getElementById('task-input');
  const taskDateInput = document.getElementById('task-date');
  const taskPrioritySelect = document.getElementById('task-priority');
  const formErrorEl = document.getElementById('form-error');

  const searchInput = document.getElementById('search-input');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const clearCompletedBtn = document.getElementById('clear-completed-btn');

  const taskListEl = document.getElementById('task-list');
  const emptyStateEl = document.getElementById('empty-state');
  const emptyTitleEl = document.getElementById('empty-title');
  const emptyDescEl = document.getElementById('empty-description');

  const editModal = document.getElementById('edit-modal');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const cancelEditBtn = document.getElementById('cancel-edit-btn');
  const editForm = document.getElementById('edit-form');
  const editTaskIdInput = document.getElementById('edit-task-id');
  const editTaskTitleInput = document.getElementById('edit-task-title');
  const editTaskDateInput = document.getElementById('edit-task-date');
  const editTaskPrioritySelect = document.getElementById('edit-task-priority');
  const editErrorEl = document.getElementById('edit-error');

  function isTouchDevice() {
    return touchDeviceQuery.matches;
  }

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', theme);

    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-pressed', String(isDark));
      themeToggleBtn.setAttribute(
        'aria-label',
        isDark ? 'Ubah ke mode terang' : 'Ubah ke mode gelap'
      );
    }

    if (themeIconEl) {
      themeIconEl.textContent = isDark ? 'light_mode' : 'dark_mode';
    }

    if (themeLabelEl) {
      themeLabelEl.textContent = isDark ? 'Terang' : 'Gelap';
    }
  }

  function initTheme() {
    const savedTheme = TaskStorage.getTheme();
    const initialTheme = savedTheme || (systemDarkQuery.matches ? 'dark' : 'light');
    applyTheme(initialTheme);
  }

  function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    TaskStorage.saveTheme(nextTheme);
  }

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function renderCurrentDate() {
    const today = new Date();
    const isCompact = mobileViewportQuery.matches;
    currentDateEl.textContent = today.toLocaleDateString('id-ID', {
      weekday: isCompact ? 'short' : 'long',
      day: 'numeric',
      month: isCompact ? 'short' : 'long',
      year: 'numeric'
    });
  }

  function formatDueDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  function showError(element, message) {
    element.textContent = message;
    element.hidden = false;
  }

  function clearError(element) {
    element.textContent = '';
    element.hidden = true;
  }

  function saveAndRender() {
    TaskStorage.saveTasks(tasks);
    render();
  }

  function getFilteredTasks() {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesFilter =
        currentFilter === 'all' ||
        (currentFilter === 'active' && !task.completed) ||
        (currentFilter === 'completed' && task.completed);

      const matchesSearch =
        normalizedQuery === '' ||
        task.title.toLowerCase().includes(normalizedQuery);

      return matchesFilter && matchesSearch;
    });
  }

  function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter((task) => task.completed).length;
    const active = total - completed;

    statTotalEl.textContent = total;
    statActiveEl.textContent = active;
    statCompletedEl.textContent = completed;
    clearCompletedBtn.hidden = completed === 0;
  }

  function updateEmptyState(visibleCount) {
    if (visibleCount > 0) {
      emptyStateEl.hidden = true;
      return;
    }

    if (tasks.length === 0) {
      emptyTitleEl.textContent = 'Belum ada tugas';
      emptyDescEl.textContent = 'Tambahkan tugas pertamamu untuk mulai mengatur jadwal.';
    } else if (searchQuery.trim() !== '') {
      emptyTitleEl.textContent = 'Tugas tidak ditemukan';
      emptyDescEl.textContent = 'Coba gunakan kata kunci pencarian yang lain.';
    } else if (currentFilter === 'active') {
      emptyTitleEl.textContent = 'Semua tugas selesai';
      emptyDescEl.textContent = 'Tidak ada tugas yang belum selesai saat ini.';
    } else {
      emptyTitleEl.textContent = 'Belum ada tugas selesai';
      emptyDescEl.textContent = 'Tandai tugas yang sudah dikerjakan untuk melihatnya di sini.';
    }

    emptyStateEl.hidden = false;
  }

  function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = `task-item${task.completed ? ' completed' : ''}`;
    li.dataset.id = task.id;

    const leftDiv = document.createElement('div');
    leftDiv.className = 'task-left';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', `Tandai "${task.title}" sebagai selesai`);

    const contentDiv = document.createElement('div');
    contentDiv.className = 'task-content';

    const titleSpan = document.createElement('span');
    titleSpan.className = 'task-title';
    titleSpan.textContent = task.title;

    const metaDiv = document.createElement('div');
    metaDiv.className = 'task-meta';

    const priorityBadge = document.createElement('span');
    const priorityKey = PRIORITY_LABELS[task.priority] ? task.priority : 'medium';
    priorityBadge.className = `priority-badge priority-${priorityKey}`;
    priorityBadge.textContent = PRIORITY_LABELS[priorityKey];
    metaDiv.appendChild(priorityBadge);

    if (task.dueDate) {
      const formattedDate = formatDueDate(task.dueDate);
      if (formattedDate) {
        const dateSpan = document.createElement('span');
        dateSpan.className = 'task-date';

        const calendarIcon = document.createElement('span');
        calendarIcon.className = 'material-symbols-rounded';
        calendarIcon.setAttribute('aria-hidden', 'true');
        calendarIcon.textContent = 'calendar_today';

        const dateText = document.createElement('span');
        dateText.textContent = formattedDate;

        dateSpan.append(calendarIcon, dateText);
        metaDiv.appendChild(dateSpan);
      }
    }

    contentDiv.append(titleSpan, metaDiv);
    leftDiv.append(checkbox, contentDiv);

    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'icon-btn edit';
    editBtn.dataset.action = 'edit';
    editBtn.setAttribute('aria-label', `Edit tugas "${task.title}"`);
    editBtn.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">edit</span>';

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'icon-btn delete';
    deleteBtn.dataset.action = 'delete';
    deleteBtn.setAttribute('aria-label', `Hapus tugas "${task.title}"`);
    deleteBtn.innerHTML = '<span class="material-symbols-rounded" aria-hidden="true">delete</span>';

    actionsDiv.append(editBtn, deleteBtn);
    li.append(leftDiv, actionsDiv);

    return li;
  }

  function render() {
    updateStats();
    const filteredTasks = getFilteredTasks();
    taskListEl.innerHTML = '';

    const fragment = document.createDocumentFragment();
    filteredTasks.forEach((task) => {
      fragment.appendChild(createTaskElement(task));
    });

    taskListEl.appendChild(fragment);
    updateEmptyState(filteredTasks.length);
  }

  function addTask(event) {
    event.preventDefault();
    const title = taskInput.value.trim();

    if (!title) {
      showError(formErrorEl, 'Nama tugas tidak boleh kosong.');
      taskInput.focus();
      return;
    }

    clearError(formErrorEl);

    const newTask = {
      id: generateId(),
      title,
      dueDate: taskDateInput.value,
      priority: taskPrioritySelect.value,
      completed: false,
      createdAt: Date.now()
    };

    tasks.unshift(newTask);
    taskForm.reset();
    taskPrioritySelect.value = 'medium';
    saveAndRender();

    // Di mobile, tutup keyboard virtual agar daftar tugas langsung terlihat.
    // Di desktop, pertahankan fokus di input untuk input cepat beruntun.
    if (isTouchDevice()) {
      taskInput.blur();
    } else {
      taskInput.focus();
    }
  }

  function toggleTaskCompletion(taskId) {
    tasks = tasks.map((task) =>
      task.id === taskId ? { ...task, completed: !task.completed } : task
    );
    saveAndRender();
  }

  function deleteTask(taskId) {
    tasks = tasks.filter((task) => task.id !== taskId);
    saveAndRender();
  }

  function clearCompletedTasks() {
    tasks = tasks.filter((task) => !task.completed);
    saveAndRender();
  }

  function openEditModal(taskId) {
    const target = tasks.find((task) => task.id === taskId);
    if (!target) return;

    lastFocusedElement = document.activeElement;
    editTaskIdInput.value = target.id;
    editTaskTitleInput.value = target.title;
    editTaskDateInput.value = target.dueDate || '';
    editTaskPrioritySelect.value = target.priority || 'medium';
    clearError(editErrorEl);

    editModal.hidden = false;
    document.body.classList.add('modal-open');

    if (!isTouchDevice()) {
      editTaskTitleInput.focus();
      editTaskTitleInput.select();
    }
  }

  function closeEditModal() {
    editModal.hidden = true;
    document.body.classList.remove('modal-open');
    editForm.reset();
    clearError(editErrorEl);

    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function' && lastFocusedElement.isConnected) {
      lastFocusedElement.focus();
    }
    lastFocusedElement = null;
  }

  function saveEditedTask(event) {
    event.preventDefault();
    const taskId = editTaskIdInput.value;
    const updatedTitle = editTaskTitleInput.value.trim();

    if (!updatedTitle) {
      showError(editErrorEl, 'Nama tugas tidak boleh kosong.');
      editTaskTitleInput.focus();
      return;
    }

    tasks = tasks.map((task) =>
      task.id === taskId
        ? {
            ...task,
            title: updatedTitle,
            dueDate: editTaskDateInput.value,
            priority: editTaskPrioritySelect.value
          }
        : task
    );

    closeEditModal();
    saveAndRender();
  }

  function setFilter(nextFilter) {
    currentFilter = nextFilter;
    filterButtons.forEach((btn) => {
      const isActive = btn.dataset.filter === nextFilter;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });
    render();
  }

  function handleGlobalKeydown(event) {
    if (event.key === 'Escape') {
      if (!editModal.hidden) {
        closeEditModal();
      } else if (document.activeElement === searchInput && searchInput.value) {
        searchInput.value = '';
        searchQuery = '';
        render();
      }
      return;
    }

    // Shortcut "/" di desktop untuk langsung fokus ke kolom pencarian
    if (
      event.key === '/' &&
      editModal.hidden &&
      !isTouchDevice() &&
      !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
    ) {
      event.preventDefault();
      searchInput.focus();
    }
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', toggleTheme);
  }

  systemDarkQuery.addEventListener('change', (event) => {
    if (!TaskStorage.getTheme()) {
      applyTheme(event.matches ? 'dark' : 'light');
    }
  });

  mobileViewportQuery.addEventListener('change', renderCurrentDate);

  taskForm.addEventListener('submit', addTask);
  taskInput.addEventListener('input', () => {
    if (!formErrorEl.hidden && taskInput.value.trim()) {
      clearError(formErrorEl);
    }
  });

  searchInput.addEventListener('input', (event) => {
    searchQuery = event.target.value;
    render();
  });

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => setFilter(btn.dataset.filter));
  });

  clearCompletedBtn.addEventListener('click', clearCompletedTasks);

  taskListEl.addEventListener('change', (event) => {
    if (!event.target.classList.contains('task-checkbox')) return;
    const taskItem = event.target.closest('.task-item');
    if (taskItem) toggleTaskCompletion(taskItem.dataset.id);
  });

  taskListEl.addEventListener('click', (event) => {
    const actionBtn = event.target.closest('button[data-action]');
    if (!actionBtn) return;

    const taskItem = actionBtn.closest('.task-item');
    if (!taskItem) return;

    const { id } = taskItem.dataset;
    if (actionBtn.dataset.action === 'edit') {
      openEditModal(id);
    } else if (actionBtn.dataset.action === 'delete') {
      deleteTask(id);
    }
  });

  editForm.addEventListener('submit', saveEditedTask);
  editTaskTitleInput.addEventListener('input', () => {
    if (!editErrorEl.hidden && editTaskTitleInput.value.trim()) {
      clearError(editErrorEl);
    }
  });

  closeModalBtn.addEventListener('click', closeEditModal);
  cancelEditBtn.addEventListener('click', closeEditModal);
  editModal.addEventListener('click', (event) => {
    if (event.target === editModal) closeEditModal();
  });

  document.addEventListener('keydown', handleGlobalKeydown);

  initTheme();
  renderCurrentDate();
  render();
})();
