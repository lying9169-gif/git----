(() => {
  const STORAGE_KEY = 'todo-items-v1';

  /** @type {Array<{id:string,title:string,completed:boolean,createdAt:number}>} */
  let todos = [];
  let currentFilter = 'all'; // all | active | completed

  const $ = (sel, parent = document) => parent.querySelector(sel);
  const $$ = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));

  const elements = {
    form: $('#todo-form'),
    input: $('#todo-input'),
    list: $('#todo-list'),
    filters: $$('.filter-btn'),
    clearCompleted: $('#clear-completed'),
    toggleAll: $('#toggle-all'),
    counter: $('#todo-count')
  };

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      todos = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(todos)) todos = [];
    } catch (e) {
      todos = [];
    }
  }

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  function createId() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function addTodo(title) {
    const trimmed = title.trim();
    if (!trimmed) return;
    todos.unshift({ id: createId(), title: trimmed, completed: false, createdAt: Date.now() });
    persist();
    render();
  }

  function removeTodo(id) {
    todos = todos.filter(t => t.id !== id);
    persist();
    render();
  }

  function updateTitle(id, title) {
    const item = todos.find(t => t.id === id);
    if (!item) return;
    const trimmed = title.trim();
    item.title = trimmed || item.title; // keep old if empty edit
    persist();
    render();
  }

  function toggleCompleted(id) {
    const item = todos.find(t => t.id === id);
    if (!item) return;
    item.completed = !item.completed;
    persist();
    render();
  }

  function clearCompleted() {
    todos = todos.filter(t => !t.completed);
    persist();
    render();
  }

  function toggleAll() {
    const shouldCompleteAll = todos.some(t => !t.completed);
    todos = todos.map(t => ({ ...t, completed: shouldCompleteAll }));
    persist();
    render();
  }

  function setFilter(filter) {
    currentFilter = filter;
    elements.filters.forEach(btn => {
      const isActive = btn.dataset.filter === filter;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });
    render();
  }

  function getFilteredTodos() {
    switch (currentFilter) {
      case 'active': return todos.filter(t => !t.completed);
      case 'completed': return todos.filter(t => t.completed);
      default: return todos;
    }
  }

  function render() {
    const filtered = getFilteredTodos();
    elements.list.innerHTML = '';
    for (const t of filtered) {
      const li = document.createElement('li');
      li.className = `todo-item${t.completed ? ' completed' : ''}`;
      li.dataset.id = t.id;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = t.completed;
      checkbox.ariaLabel = '切换完成状态';
      checkbox.addEventListener('change', () => toggleCompleted(t.id));

      const titleWrap = document.createElement('div');
      titleWrap.className = 'todo-title';

      const titleInput = document.createElement('input');
      titleInput.type = 'text';
      titleInput.value = t.title;
      titleInput.title = '双击或回车编辑';
      titleInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') updateTitle(t.id, titleInput.value);
      });
      titleInput.addEventListener('blur', () => updateTitle(t.id, titleInput.value));

      titleWrap.appendChild(titleInput);

      const actions = document.createElement('div');
      actions.className = 'todo-actions';

      const delBtn = document.createElement('button');
      delBtn.className = 'danger';
      delBtn.textContent = '删除';
      delBtn.ariaLabel = '删除待办';
      delBtn.addEventListener('click', () => removeTodo(t.id));

      const toggleBtn = document.createElement('button');
      toggleBtn.className = 'success';
      toggleBtn.textContent = t.completed ? '撤销' : '完成';
      toggleBtn.addEventListener('click', () => toggleCompleted(t.id));

      actions.appendChild(toggleBtn);
      actions.appendChild(delBtn);

      li.appendChild(checkbox);
      li.appendChild(titleWrap);
      li.appendChild(actions);
      elements.list.appendChild(li);
    }

    const remaining = todos.filter(t => !t.completed).length;
    elements.counter.textContent = `${remaining} 个待办`;
  }

  // event wiring
  elements.form.addEventListener('submit', (e) => {
    e.preventDefault();
    addTodo(elements.input.value);
    elements.input.value = '';
  });

  elements.filters.forEach(btn => {
    btn.addEventListener('click', () => setFilter(btn.dataset.filter));
  });

  elements.clearCompleted.addEventListener('click', clearCompleted);
  elements.toggleAll.addEventListener('click', toggleAll);

  // boot
  load();
  render();
})();




