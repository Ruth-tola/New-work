/**
 * TaskFlow Dashboard — Modern Pure Vanilla JS Application
 * Persistent Storage: LocalStorage
 */

// Storage Keys
const STORAGE_KEYS = {
  TASKS: 'taskflow_tasks_v1',
  CATEGORIES: 'taskflow_categories_v1',
  SETTINGS: 'taskflow_settings_v1'
};

// Initial Default Categories
const DEFAULT_CATEGORIES = [
  { id: 'cat_work', name: 'Work', color: '#6366f1' },
  { id: 'cat_personal', name: 'Personal', color: '#ec4899' },
  { id: 'cat_design', name: 'Design', color: '#8b5cf6' },
  { id: 'cat_health', name: 'Health', color: '#10b981' },
  { id: 'cat_finance', name: 'Finance', color: '#f59e0b' }
];

// Helper to get formatted date string for today/tomorrow
function getFormattedDate(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

// Initial Default Sample Tasks
const DEFAULT_TASKS = [
  {
    id: 'task_sample_1',
    title: 'Complete Web Dashboard UI Refactor',
    description: 'Implement dark glassmorphism styling, responsive sidebar layout, and native dialog modals without external libraries.',
    category: 'Design',
    priority: 'high',
    dueDate: getFormattedDate(0), // Today
    dueTime: '17:00',
    completed: false,
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    subtasks: [
      { id: 'sub_1_1', title: 'Design SVG progress ring', completed: true },
      { id: 'sub_1_2', title: 'Write CSS grid layout', completed: true },
      { id: 'sub_1_3', title: 'Test responsive viewports', completed: false }
    ]
  },
  {
    id: 'task_sample_2',
    title: 'Review Q3 Financial Quarter Budget',
    description: 'Analyze project expenditure and allocate resources for upcoming Q4 marketing sprints.',
    category: 'Finance',
    priority: 'medium',
    dueDate: getFormattedDate(2),
    dueTime: '11:30',
    completed: false,
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    subtasks: [
      { id: 'sub_2_1', title: 'Gather vendor receipts', completed: true },
      { id: 'sub_2_2', title: 'Draft summary spreadsheet', completed: false }
    ]
  },
  {
    id: 'task_sample_3',
    title: 'Morning 5K Jog & Wellness Routine',
    description: 'Outdoor cardio run around the park followed by 15-min hydration and stretching session.',
    category: 'Health',
    priority: 'low',
    dueDate: getFormattedDate(0), // Today
    dueTime: '07:00',
    completed: true,
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    subtasks: []
  },
  {
    id: 'task_sample_4',
    title: 'Client Strategy & Alignment Sync',
    description: 'Present prototype deliverables and discuss next milestones with key stakeholders.',
    category: 'Work',
    priority: 'high',
    dueDate: getFormattedDate(1), // Tomorrow
    dueTime: '15:00',
    completed: false,
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    subtasks: [
      { id: 'sub_4_1', title: 'Prepare slide deck', completed: true },
      { id: 'sub_4_2', title: 'Record video demo walkthrough', completed: false }
    ]
  },
  {
    id: 'task_sample_5',
    title: 'Weekly Groceries & Home Essentials',
    description: 'Stock up on organic produce, fruits, coffee beans, and household cleaning supplies.',
    category: 'Personal',
    priority: 'low',
    dueDate: getFormattedDate(-1), // Yesterday (Overdue)
    dueTime: '18:00',
    completed: false,
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    subtasks: []
  }
];

// App State Management
class TaskApp {
  constructor() {
    this.tasks = [];
    this.categories = [];
    this.activeView = 'all'; // 'all', 'today', 'upcoming', 'important', 'completed', or category name
    this.activeCategoryFilter = null;
    this.searchQuery = '';
    this.priorityFilter = 'all';
    this.statusFilter = 'all';
    this.sortBy = 'dueDate-asc';
    this.viewMode = 'list'; // 'list' or 'board'
    this.editingSubtasks = []; // Temporary storage for modal dialog subtasks

    this.init();
  }

  init() {
    this.loadData();
    this.cacheDOM();
    this.bindEvents();
    this.render();
  }

  // Persistent WebStorage Operations
  loadData() {
    try {
      const storedTasks = localStorage.getItem(STORAGE_KEYS.TASKS);
      const storedCats = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
      const storedSettings = localStorage.getItem(STORAGE_KEYS.SETTINGS);

      if (storedTasks) {
        this.tasks = JSON.parse(storedTasks);
      } else {
        this.tasks = [...DEFAULT_TASKS];
        this.saveTasks();
      }

      if (storedCats) {
        this.categories = JSON.parse(storedCats);
      } else {
        this.categories = [...DEFAULT_CATEGORIES];
        this.saveCategories();
      }

      if (storedSettings) {
        const settings = JSON.parse(storedSettings);
        this.viewMode = settings.viewMode || 'list';
        this.sortBy = settings.sortBy || 'dueDate-asc';
      }
    } catch (err) {
      console.error('Error loading data from localStorage:', err);
      this.tasks = [...DEFAULT_TASKS];
      this.categories = [...DEFAULT_CATEGORIES];
    }
  }

  saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(this.tasks));
    } catch (err) {
      console.error('Failed to save tasks to localStorage:', err);
    }
  }

  saveCategories() {
    try {
      localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(this.categories));
    } catch (err) {
      console.error('Failed to save categories to localStorage:', err);
    }
  }

  saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify({
        viewMode: this.viewMode,
        sortBy: this.sortBy
      }));
    } catch (err) {
      console.error('Failed to save settings:', err);
    }
  }

  resetToDefaults() {
    this.tasks = JSON.parse(JSON.stringify(DEFAULT_TASKS));
    this.categories = JSON.parse(JSON.stringify(DEFAULT_CATEGORIES));
    this.activeView = 'all';
    this.activeCategoryFilter = null;
    this.searchQuery = '';
    this.saveTasks();
    this.saveCategories();
    this.render();
    this.showToast('Reset data to initial samples!', 'info');
  }

  // Cache DOM Elements
  cacheDOM() {
    // Nav & Controls
    this.navList = document.querySelectorAll('.nav-btn');
    this.categoryListEl = document.getElementById('category-list');
    this.searchInput = document.getElementById('search-input');
    this.searchClearBtn = document.getElementById('search-clear');
    this.btnOpenAddModal = document.getElementById('btn-open-add-modal');
    this.btnResetData = document.getElementById('btn-reset-data');
    this.btnAddCategory = document.getElementById('btn-add-category');
    this.btnEmptyAdd = document.getElementById('btn-empty-add');

    // Header Title Elements
    this.headerTitle = document.getElementById('header-title');
    this.headerSubtitle = document.getElementById('header-subtitle');

    // Stats Elements
    this.statTotal = document.getElementById('stat-total');
    this.statPending = document.getElementById('stat-pending');
    this.statCompleted = document.getElementById('stat-completed');
    this.statPercentage = document.getElementById('stat-percentage');
    this.statRatio = document.getElementById('stat-ratio');
    this.statRingFill = document.getElementById('stat-ring-fill');

    // Counts badges
    this.countAll = document.getElementById('count-all');
    this.countToday = document.getElementById('count-today');
    this.countUpcoming = document.getElementById('count-upcoming');
    this.countImportant = document.getElementById('count-important');
    this.countCompleted = document.getElementById('count-completed');

    // Filters & Sorting
    this.filterPriority = document.getElementById('filter-priority');
    this.filterStatus = document.getElementById('filter-status');
    this.sortBySelect = document.getElementById('sort-by');
    this.viewListBtn = document.getElementById('view-list-btn');
    this.viewBoardBtn = document.getElementById('view-board-btn');

    // Task Displays
    this.taskListContainer = document.getElementById('task-list');
    this.taskBoardContainer = document.getElementById('task-board');
    this.boardCardsPending = document.getElementById('board-cards-pending');
    this.boardCardsCompleted = document.getElementById('board-cards-completed');
    this.boardCountPending = document.getElementById('board-count-pending');
    this.boardCountCompleted = document.getElementById('board-count-completed');
    this.emptyState = document.getElementById('empty-state');

    // Charts & Right Panel
    this.chartHighVal = document.getElementById('chart-high-val');
    this.chartHighBar = document.getElementById('chart-high-bar');
    this.chartMediumVal = document.getElementById('chart-medium-val');
    this.chartMediumBar = document.getElementById('chart-medium-bar');
    this.chartLowVal = document.getElementById('chart-low-val');
    this.chartLowBar = document.getElementById('chart-low-bar');
    this.quickAddForm = document.getElementById('quick-add-form');
    this.quickCategorySelect = document.getElementById('quick-category');

    // Task Modal
    this.taskModal = document.getElementById('task-modal');
    this.taskForm = document.getElementById('task-form');
    this.modalHeading = document.getElementById('modal-heading');
    this.taskIdInput = document.getElementById('task-id');
    this.taskTitleInput = document.getElementById('task-title-input');
    this.taskDescInput = document.getElementById('task-desc-input');
    this.taskCategorySelect = document.getElementById('task-category-select');
    this.taskDateInput = document.getElementById('task-date-input');
    this.taskTimeInput = document.getElementById('task-time-input');
    this.subtaskInput = document.getElementById('subtask-input');
    this.btnAddSubtask = document.getElementById('btn-add-subtask');
    this.modalSubtaskList = document.getElementById('modal-subtask-list');
    this.modalCloseBtn = document.getElementById('modal-close');
    this.btnCancelModal = document.getElementById('btn-cancel-modal');

    // Category Modal
    this.categoryModal = document.getElementById('category-modal');
    this.categoryForm = document.getElementById('category-form');
    this.catNameInput = document.getElementById('cat-name-input');
    this.catColorInput = document.getElementById('cat-color-input');
    this.catModalCloseBtn = document.getElementById('cat-modal-close');
    this.btnCancelCat = document.getElementById('btn-cancel-cat');
  }

  // Bind Event Listeners
  bindEvents() {
    // Navigation items
    this.navList.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const value = btn.getAttribute('data-filter-value');
        this.setActiveView(value);
      });
    });

    // Search bar
    this.searchInput.addEventListener('input', (e) => {
      this.searchQuery = e.target.value.toLowerCase().trim();
      this.searchClearBtn.hidden = !this.searchQuery;
      this.renderTasks();
    });

    this.searchClearBtn.addEventListener('click', () => {
      this.searchInput.value = '';
      this.searchQuery = '';
      this.searchClearBtn.hidden = true;
      this.renderTasks();
    });

    // Modal Triggers
    this.btnOpenAddModal.addEventListener('click', () => this.openTaskModal());
    this.btnEmptyAdd.addEventListener('click', () => this.openTaskModal());
    this.modalCloseBtn.addEventListener('click', () => this.closeTaskModal());
    this.btnCancelModal.addEventListener('click', () => this.closeTaskModal());

    // Category Modal
    this.btnAddCategory.addEventListener('click', () => this.openCategoryModal());
    this.catModalCloseBtn.addEventListener('click', () => this.closeCategoryModal());
    this.btnCancelCat.addEventListener('click', () => this.closeCategoryModal());
    this.categoryForm.addEventListener('submit', (e) => this.handleCategorySubmit(e));

    // Reset Data
    this.btnResetData.addEventListener('click', () => {
      if (confirm('Are you sure you want to reset all tasks and categories to default samples?')) {
        this.resetToDefaults();
      }
    });

    // Filters & Sorting
    this.filterPriority.addEventListener('change', (e) => {
      this.priorityFilter = e.target.value;
      this.renderTasks();
    });

    this.filterStatus.addEventListener('change', (e) => {
      this.statusFilter = e.target.value;
      this.renderTasks();
    });

    this.sortBySelect.addEventListener('change', (e) => {
      this.sortBy = e.target.value;
      this.saveSettings();
      this.renderTasks();
    });

    // View Mode Toggle
    this.viewListBtn.addEventListener('click', () => this.setViewMode('list'));
    this.viewBoardBtn.addEventListener('click', () => this.setViewMode('board'));

    // Task Form Submit
    this.taskForm.addEventListener('submit', (e) => this.handleTaskFormSubmit(e));

    // Quick Add Form Submit
    this.quickAddForm.addEventListener('submit', (e) => this.handleQuickAdd(e));

    // Subtask Builder in Modal
    this.btnAddSubtask.addEventListener('click', () => this.handleAddSubtaskModal());
    this.subtaskInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.handleAddSubtaskModal();
      }
    });
  }

  // View Navigation Handler
  setActiveView(viewName) {
    this.activeView = viewName;
    this.activeCategoryFilter = null;

    this.navList.forEach(btn => {
      if (btn.getAttribute('data-filter-value') === viewName) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    // Deactivate category active states
    document.querySelectorAll('.category-item').forEach(el => el.classList.remove('active'));

    // Update Header Text
    const headersMap = {
      all: { title: 'All Tasks', sub: 'Overview of all your workspace tasks' },
      today: { title: 'Due Today', sub: 'Tasks scheduled to be completed today' },
      upcoming: { title: 'Upcoming Tasks', sub: 'Future tasks lined up in your pipeline' },
      important: { title: 'High Priority', sub: 'Critical items requiring immediate attention' },
      completed: { title: 'Completed Tasks', sub: 'Archive of finished goals and accomplishments' }
    };

    if (headersMap[viewName]) {
      this.headerTitle.textContent = headersMap[viewName].title;
      this.headerSubtitle.textContent = headersMap[viewName].sub;
    }

    this.renderTasks();
  }

  setActiveCategory(categoryName) {
    this.activeView = 'category';
    this.activeCategoryFilter = categoryName;

    this.navList.forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.category-item').forEach(el => {
      if (el.getAttribute('data-category') === categoryName) {
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    });

    this.headerTitle.textContent = `${categoryName} Tasks`;
    this.headerSubtitle.textContent = `Filtered by category: ${categoryName}`;

    this.renderTasks();
  }

  setViewMode(mode) {
    this.viewMode = mode;
    this.saveSettings();

    if (mode === 'list') {
      this.viewListBtn.classList.add('active');
      this.viewBoardBtn.classList.remove('active');
      this.taskListContainer.classList.remove('hidden');
      this.taskBoardContainer.classList.add('hidden');
    } else {
      this.viewBoardBtn.classList.add('active');
      this.viewListBtn.classList.remove('active');
      this.taskListContainer.classList.add('hidden');
      this.taskBoardContainer.classList.remove('hidden');
    }
    this.renderTasks();
  }

  // Filter Tasks Engine
  getFilteredTasks() {
    const todayStr = getFormattedDate(0);

    return this.tasks.filter(task => {
      // 1. Sidebar View Filter
      if (this.activeView === 'today') {
        if (task.dueDate !== todayStr) return false;
      } else if (this.activeView === 'upcoming') {
        if (!task.dueDate || task.dueDate <= todayStr) return false;
      } else if (this.activeView === 'important') {
        if (task.priority !== 'high') return false;
      } else if (this.activeView === 'completed') {
        if (!task.completed) return false;
      } else if (this.activeView === 'category') {
        if (task.category !== this.activeCategoryFilter) return false;
      }

      // 2. Priority Filter Dropdown
      if (this.priorityFilter !== 'all' && task.priority !== this.priorityFilter) {
        return false;
      }

      // 3. Status Filter Dropdown
      if (this.statusFilter === 'active' && task.completed) return false;
      if (this.statusFilter === 'completed' && !task.completed) return false;

      // 4. Search Query Match
      if (this.searchQuery) {
        const inTitle = task.title.toLowerCase().includes(this.searchQuery);
        const inDesc = task.description.toLowerCase().includes(this.searchQuery);
        const inCat = task.category.toLowerCase().includes(this.searchQuery);
        if (!inTitle && !inDesc && !inCat) return false;
      }

      return true;
    });
  }

  // Sort Tasks Engine
  sortTasks(tasksList) {
    return tasksList.sort((a, b) => {
      switch (this.sortBy) {
        case 'dueDate-asc':
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return a.dueDate.localeCompare(b.dueDate);
        case 'dueDate-desc':
          if (!a.dueDate) return 1;
          if (!b.dueDate) return -1;
          return b.dueDate.localeCompare(a.dueDate);
        case 'priority-desc':
          const pMap = { high: 3, medium: 2, low: 1 };
          return pMap[b.priority] - pMap[a.priority];
        case 'created-desc':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'title-asc':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });
  }

  // Main Render Loop
  render() {
    this.renderCategories();
    this.renderStats();
    this.renderCharts();
    this.renderTasks();
  }

  // Render Sidebar Categories
  renderCategories() {
    // Populate Sidebar Category Navigation
    this.categoryListEl.innerHTML = '';
    this.categories.forEach(cat => {
      const taskCount = this.tasks.filter(t => t.category === cat.name).length;
      const catEl = document.createElement('div');
      catEl.className = `category-item ${this.activeCategoryFilter === cat.name ? 'active' : ''}`;
      catEl.setAttribute('data-category', cat.name);
      catEl.innerHTML = `
        <span class="category-dot" style="background-color: ${cat.color};"></span>
        <span>${cat.name}</span>
        <span class="category-count">${taskCount}</span>
      `;
      catEl.addEventListener('click', () => this.setActiveCategory(cat.name));
      this.categoryListEl.appendChild(catEl);
    });

    // Populate Select Inputs
    const optionsHTML = this.categories.map(cat => `<option value="${cat.name}">${cat.name}</option>`).join('');
    this.quickCategorySelect.innerHTML = optionsHTML;
    this.taskCategorySelect.innerHTML = optionsHTML;
  }

  // Render Metrics & Stats Cards
  renderStats() {
    const total = this.tasks.length;
    const completed = this.tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    this.statTotal.textContent = total;
    this.statPending.textContent = pending;
    this.statCompleted.textContent = completed;
    this.statPercentage.textContent = `${percentage}%`;
    this.statRatio.textContent = `${completed} of ${total} tasks done`;

    // SVG Progress Ring Calculation
    // r = 21, circumference = 2 * PI * 21 ≈ 131.95
    const circumference = 131.95;
    const offset = circumference - (percentage / 100) * circumference;
    this.statRingFill.style.strokeDashoffset = offset;

    // Sidebar Badge Counts
    const todayStr = getFormattedDate(0);
    this.countAll.textContent = total;
    this.countToday.textContent = this.tasks.filter(t => t.dueDate === todayStr && !t.completed).length;
    this.countUpcoming.textContent = this.tasks.filter(t => t.dueDate > todayStr && !t.completed).length;
    this.countImportant.textContent = this.tasks.filter(t => t.priority === 'high' && !t.completed).length;
    this.countCompleted.textContent = completed;
  }

  // Render Analytics Breakdown Charts
  renderCharts() {
    const total = this.tasks.length || 1; // Prevent div by 0
    const highCount = this.tasks.filter(t => t.priority === 'high').length;
    const mediumCount = this.tasks.filter(t => t.priority === 'medium').length;
    const lowCount = this.tasks.filter(t => t.priority === 'low').length;

    this.chartHighVal.textContent = highCount;
    this.chartHighBar.style.width = `${(highCount / total) * 100}%`;

    this.chartMediumVal.textContent = mediumCount;
    this.chartMediumBar.style.width = `${(mediumCount / total) * 100}%`;

    this.chartLowVal.textContent = lowCount;
    this.chartLowBar.style.width = `${(lowCount / total) * 100}%`;
  }

  // Render Tasks (List or Board view)
  renderTasks() {
    const rawFiltered = this.getFilteredTasks();
    const sortedTasks = this.sortTasks([...rawFiltered]);

    if (sortedTasks.length === 0) {
      this.emptyState.classList.remove('hidden');
      this.taskListContainer.classList.add('hidden');
      this.taskBoardContainer.classList.add('hidden');
      return;
    }

    this.emptyState.classList.add('hidden');

    if (this.viewMode === 'list') {
      this.taskListContainer.classList.remove('hidden');
      this.taskBoardContainer.classList.add('hidden');
      this.renderListView(sortedTasks);
    } else {
      this.taskBoardContainer.classList.remove('hidden');
      this.taskListContainer.classList.add('hidden');
      this.renderBoardView(sortedTasks);
    }
  }

  // Render List View
  renderListView(tasks) {
    this.taskListContainer.innerHTML = '';
    const todayStr = getFormattedDate(0);

    tasks.forEach(task => {
      const card = document.createElement('div');
      card.className = `task-card ${task.completed ? 'completed' : ''}`;
      card.setAttribute('data-id', task.id);

      // Due Date status logic
      let dueDateHtml = '';
      if (task.dueDate) {
        let dateClass = '';
        let dateLabel = task.dueDate;

        if (task.dueDate < todayStr && !task.completed) {
          dateClass = 'overdue';
          dateLabel = `Overdue (${task.dueDate})`;
        } else if (task.dueDate === todayStr) {
          dateClass = 'due-today';
          dateLabel = 'Due Today';
        }

        dueDateHtml = `
          <div class="meta-item ${dateClass}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            <span>${dateLabel} ${task.dueTime ? `@ ${task.dueTime}` : ''}</span>
          </div>
        `;
      }

      // Subtasks inline summary
      let subtasksHtml = '';
      if (task.subtasks && task.subtasks.length > 0) {
        const completedCount = task.subtasks.filter(s => s.completed).length;
        const totalCount = task.subtasks.length;
        
        const inlineItems = task.subtasks.map(s => `
          <div class="subtask-item-inline ${s.completed ? 'done' : ''}">
            <input type="checkbox" ${s.completed ? 'checked' : ''} data-task-id="${task.id}" data-sub-id="${s.id}" class="subtask-toggle">
            <span>${this.escapeHTML(s.title)}</span>
          </div>
        `).join('');

        subtasksHtml = `
          <div class="subtasks-preview">
            <div class="meta-item" style="margin-bottom: 4px; font-weight: 600;">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
              <span>Subtasks (${completedCount}/${totalCount})</span>
            </div>
            ${inlineItems}
          </div>
        `;
      }

      card.innerHTML = `
        <label class="checkbox-container">
          <input type="checkbox" ${task.completed ? 'checked' : ''} class="task-checkbox">
          <span class="checkmark"></span>
        </label>

        <div class="task-main-details">
          <div class="task-header-row">
            <h4 class="task-title">${this.escapeHTML(task.title)}</h4>
            <div class="task-badges">
              <span class="badge-priority priority-${task.priority}">${task.priority}</span>
              <span class="badge-category">${this.escapeHTML(task.category)}</span>
            </div>
          </div>

          ${task.description ? `<p class="task-description">${this.escapeHTML(task.description)}</p>` : ''}
          
          ${subtasksHtml}

          <div class="task-meta-row">
            ${dueDateHtml}
          </div>
        </div>

        <div class="task-actions">
          <button class="task-action-btn edit-btn" title="Edit Task">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          </button>
          <button class="task-action-btn duplicate-btn" title="Duplicate Task">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          </button>
          <button class="task-action-btn delete-btn" title="Delete Task">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        </div>
      `;

      // Card Events
      const checkbox = card.querySelector('.task-checkbox');
      checkbox.addEventListener('change', () => this.toggleTaskComplete(task.id));

      const titleEl = card.querySelector('.task-title');
      titleEl.addEventListener('click', () => this.openTaskModal(task));

      const editBtn = card.querySelector('.edit-btn');
      editBtn.addEventListener('click', () => this.openTaskModal(task));

      const dupBtn = card.querySelector('.duplicate-btn');
      dupBtn.addEventListener('click', () => this.duplicateTask(task));

      const delBtn = card.querySelector('.delete-btn');
      delBtn.addEventListener('click', () => this.deleteTask(task.id));

      // Subtask inline toggle events
      card.querySelectorAll('.subtask-toggle').forEach(stToggle => {
        stToggle.addEventListener('change', (e) => {
          const tId = e.target.getAttribute('data-task-id');
          const sId = e.target.getAttribute('data-sub-id');
          this.toggleSubtaskComplete(tId, sId);
        });
      });

      this.taskListContainer.appendChild(card);
    });
  }

  // Render Board (Kanban) View
  renderBoardView(tasks) {
    this.boardCardsPending.innerHTML = '';
    this.boardCardsCompleted.innerHTML = '';

    const pending = tasks.filter(t => !t.completed);
    const completed = tasks.filter(t => t.completed);

    this.boardCountPending.textContent = pending.length;
    this.boardCountCompleted.textContent = completed.length;

    const renderColumnCards = (cardsList, container) => {
      cardsList.forEach(task => {
        const card = document.createElement('div');
        card.className = `task-card ${task.completed ? 'completed' : ''}`;
        card.innerHTML = `
          <label class="checkbox-container">
            <input type="checkbox" ${task.completed ? 'checked' : ''} class="task-checkbox">
            <span class="checkmark"></span>
          </label>
          <div class="task-main-details">
            <div class="task-header-row">
              <h4 class="task-title">${this.escapeHTML(task.title)}</h4>
            </div>
            <div class="task-badges" style="margin-top: 4px;">
              <span class="badge-priority priority-${task.priority}">${task.priority}</span>
              <span class="badge-category">${this.escapeHTML(task.category)}</span>
            </div>
          </div>
        `;
        card.querySelector('.task-checkbox').addEventListener('change', () => this.toggleTaskComplete(task.id));
        card.querySelector('.task-title').addEventListener('click', () => this.openTaskModal(task));
        container.appendChild(card);
      });
    };

    renderColumnCards(pending, this.boardCardsPending);
    renderColumnCards(completed, this.boardCardsCompleted);
  }

  // CRUD Actions
  toggleTaskComplete(taskId) {
    const task = this.tasks.find(t => t.id === taskId);
    if (task) {
      task.completed = !task.completed;
      this.saveTasks();
      this.render();
      this.showToast(task.completed ? 'Task marked as completed! 🎉' : 'Task restored to active.', 'success');
    }
  }

  toggleSubtaskComplete(taskId, subtaskId) {
    const task = this.tasks.find(t => t.id === taskId);
    if (task && task.subtasks) {
      const sub = task.subtasks.find(s => s.id === subtaskId);
      if (sub) {
        sub.completed = !sub.completed;
        this.saveTasks();
        this.render();
      }
    }
  }

  deleteTask(taskId) {
    this.tasks = this.tasks.filter(t => t.id !== taskId);
    this.saveTasks();
    this.render();
    this.showToast('Task deleted', 'danger');
  }

  duplicateTask(task) {
    const copy = JSON.parse(JSON.stringify(task));
    copy.id = `task_${Date.now()}_${Math.floor(Math.random()*1000)}`;
    copy.title = `${copy.title} (Copy)`;
    copy.createdAt = new Date().toISOString();
    this.tasks.unshift(copy);
    this.saveTasks();
    this.render();
    this.showToast('Task duplicated!', 'info');
  }

  handleQuickAdd(e) {
    e.preventDefault();
    const titleInput = document.getElementById('quick-title');
    const prioritySelect = document.getElementById('quick-priority');
    const categorySelect = document.getElementById('quick-category');

    const title = titleInput.value.trim();
    if (!title) return;

    const newTask = {
      id: `task_${Date.now()}_${Math.floor(Math.random()*1000)}`,
      title,
      description: '',
      category: categorySelect.value || 'Work',
      priority: prioritySelect.value || 'medium',
      dueDate: getFormattedDate(0),
      dueTime: '',
      completed: false,
      createdAt: new Date().toISOString(),
      subtasks: []
    };

    this.tasks.unshift(newTask);
    this.saveTasks();
    this.render();

    titleInput.value = '';
    this.showToast('New task added!', 'success');
  }

  // Modal Dialog Handlers
  openTaskModal(task = null) {
    if (task) {
      this.modalHeading.textContent = 'Edit Task';
      this.taskIdInput.value = task.id;
      this.taskTitleInput.value = task.title;
      this.taskDescInput.value = task.description || '';
      this.taskCategorySelect.value = task.category;
      this.taskDateInput.value = task.dueDate || '';
      this.taskTimeInput.value = task.dueTime || '';

      const pRadio = this.taskForm.querySelector(`input[name="priority"][value="${task.priority}"]`);
      if (pRadio) pRadio.checked = true;

      this.editingSubtasks = task.subtasks ? JSON.parse(JSON.stringify(task.subtasks)) : [];
    } else {
      this.modalHeading.textContent = 'Create New Task';
      this.taskIdInput.value = '';
      this.taskForm.reset();
      this.taskDateInput.value = getFormattedDate(0);
      this.editingSubtasks = [];
    }

    this.renderModalSubtasks();
    this.taskModal.showModal();
  }

  closeTaskModal() {
    this.taskModal.close();
  }

  handleAddSubtaskModal() {
    const val = this.subtaskInput.value.trim();
    if (!val) return;

    this.editingSubtasks.push({
      id: `sub_${Date.now()}_${Math.floor(Math.random()*1000)}`,
      title: val,
      completed: false
    });

    this.subtaskInput.value = '';
    this.renderModalSubtasks();
  }

  removeModalSubtask(subId) {
    this.editingSubtasks = this.editingSubtasks.filter(s => s.id !== subId);
    this.renderModalSubtasks();
  }

  renderModalSubtasks() {
    this.modalSubtaskList.innerHTML = '';
    this.editingSubtasks.forEach(s => {
      const li = document.createElement('li');
      li.className = 'subtask-item';
      li.innerHTML = `
        <span>${this.escapeHTML(s.title)}</span>
        <button type="button" class="icon-btn-small" style="color: #ef4444;" title="Remove">&times;</button>
      `;
      li.querySelector('button').addEventListener('click', () => this.removeModalSubtask(s.id));
      this.modalSubtaskList.appendChild(li);
    });
  }

  handleTaskFormSubmit(e) {
    e.preventDefault();

    const id = this.taskIdInput.value;
    const title = this.taskTitleInput.value.trim();
    const description = this.taskDescInput.value.trim();
    const category = this.taskCategorySelect.value;
    const priority = this.taskForm.querySelector('input[name="priority"]:checked').value;
    const dueDate = this.taskDateInput.value;
    const dueTime = this.taskTimeInput.value;

    if (!title) return;

    if (id) {
      // Update Existing
      const task = this.tasks.find(t => t.id === id);
      if (task) {
        task.title = title;
        task.description = description;
        task.category = category;
        task.priority = priority;
        task.dueDate = dueDate;
        task.dueTime = dueTime;
        task.subtasks = [...this.editingSubtasks];
        this.showToast('Task updated!', 'success');
      }
    } else {
      // Create New
      const newTask = {
        id: `task_${Date.now()}_${Math.floor(Math.random()*1000)}`,
        title,
        description,
        category,
        priority,
        dueDate,
        dueTime,
        completed: false,
        createdAt: new Date().toISOString(),
        subtasks: [...this.editingSubtasks]
      };
      this.tasks.unshift(newTask);
      this.showToast('Task created successfully!', 'success');
    }

    this.saveTasks();
    this.render();
    this.closeTaskModal();
  }

  // Category Modal Handlers
  openCategoryModal() {
    this.catNameInput.value = '';
    this.categoryModal.showModal();
  }

  closeCategoryModal() {
    this.categoryModal.close();
  }

  handleCategorySubmit(e) {
    e.preventDefault();
    const name = this.catNameInput.value.trim();
    const color = this.catColorInput.value;

    if (!name) return;

    if (this.categories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
      this.showToast('Category already exists!', 'danger');
      return;
    }

    const newCat = {
      id: `cat_${Date.now()}`,
      name,
      color
    };

    this.categories.push(newCat);
    this.saveCategories();
    this.render();
    this.closeCategoryModal();
    this.showToast(`Category "${name}" created!`, 'success');
  }

  // UI Toast Notification
  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span>${this.escapeHTML(message)}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(20px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 2600);
  }

  // Security Helper: Escape HTML
  escapeHTML(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}

// Initialize Application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.app = new TaskApp();
});
