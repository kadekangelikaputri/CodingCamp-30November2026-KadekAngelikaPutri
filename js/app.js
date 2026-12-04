// ============================================================
// storageModule — Revealing Module Pattern
// Handles all localStorage read/write for tasks and links.
// Requirements: 5.1, 5.2, 5.3, 5.4, 5.5
// ============================================================

const storageModule = (function () {
  const STORAGE_KEY_TASKS = 'dashboard_tasks';
  const STORAGE_KEY_LINKS = 'dashboard_links';

  /**
   * Load tasks from localStorage.
   * Returns an empty array when the key is absent or the stored value
   * cannot be parsed as JSON.
   * @returns {Array}
   */
  function loadTasks() {
    const raw = localStorage.getItem(STORAGE_KEY_TASKS);
    if (raw === null) {
      return [];
    }
    try {
      return JSON.parse(raw);
    } catch (err) {
      console.error('[storageModule] Failed to parse tasks from localStorage:', err);
      return [];
    }
  }

  /**
   * Persist tasks to localStorage.
   * Logs quota errors but does not rethrow — in-memory state remains intact.
   * @param {Array} tasks
   */
  function saveTasks(tasks) {
    try {
      localStorage.setItem(STORAGE_KEY_TASKS, JSON.stringify(tasks));
    } catch (err) {
      console.error('[storageModule] Failed to save tasks to localStorage:', err);
    }
  }

  /**
   * Load links from localStorage.
   * Returns an empty array when the key is absent or the stored value
   * cannot be parsed as JSON.
   * @returns {Array}
   */
  function loadLinks() {
    const raw = localStorage.getItem(STORAGE_KEY_LINKS);
    if (raw === null) {
      return [];
    }
    try {
      return JSON.parse(raw);
    } catch (err) {
      console.error('[storageModule] Failed to parse links from localStorage:', err);
      return [];
    }
  }

  /**
   * Persist links to localStorage.
   * Logs quota errors but does not rethrow — in-memory state remains intact.
   * @param {Array} links
   */
  function saveLinks(links) {
    try {
      localStorage.setItem(STORAGE_KEY_LINKS, JSON.stringify(links));
    } catch (err) {
      console.error('[storageModule] Failed to save links to localStorage:', err);
    }
  }

  // Public API
  return { loadTasks, saveTasks, loadLinks, saveLinks };
})();

// ============================================================
// greetingModule — Revealing Module Pattern
// Displays the current time, date, and a contextual greeting.
// Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7
// ============================================================

const greetingModule = (function () {
  /**
   * Map an hour (0–23) to the appropriate time-of-day greeting.
   * - 05–11 → "Good Morning"
   * - 12–17 → "Good Afternoon"
   * - 18–20 → "Good Evening"
   * - 21–23, 00–04 → "Good Night"
   * @param {number} hour  Integer in the range 0–23
   * @returns {string}
   */
  function formatGreeting(hour) {
    if (hour >= 5 && hour <= 11) return 'Good Morning';
    if (hour >= 12 && hour <= 17) return 'Good Afternoon';
    if (hour >= 18 && hour <= 20) return 'Good Evening';
    return 'Good Night'; // 21–23 and 00–04
  }

  /**
   * Derive the current date/time and push text into the DOM elements
   * inside #greeting-section.
   */
  function update() {
    const now = new Date();

    // Time — HH:MM (Requirement 1.1)
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const timeEl = document.getElementById('time-display');
    if (timeEl) timeEl.textContent = `${hours}:${minutes}`;

    // Date — e.g. "Monday, 2 June 2025" (Requirement 1.2)
    const dateEl = document.getElementById('date-display');
    if (dateEl) {
      dateEl.textContent = now.toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    }

    // Greeting (Requirements 1.3–1.7)
    const greetingEl = document.getElementById('greeting-text');
    if (greetingEl) greetingEl.textContent = formatGreeting(now.getHours());
  }

  /**
   * Initialise the greeting section: render immediately, then refresh
   * every 60 seconds so the displayed time stays current.
   */
  function init() {
    update();
    setInterval(update, 60000);
  }

  // Public API — formatGreeting is exposed so unit/property tests can
  // import it directly without touching the DOM.
  return { init, formatGreeting };
})();

// ============================================================
// timerModule — Revealing Module Pattern
// 25-minute countdown timer with Start, Stop, and Reset controls.
// Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8
// ============================================================

const timerModule = (function () {
  // Module-scope state
  let totalSeconds = 1500; // 25 minutes * 60 seconds
  let intervalId = null;
  let running = false;

  /**
   * Format seconds as zero-padded MM:SS string.
   * @param {number} seconds - Non-negative integer
   * @returns {string} - Formatted time string "MM:SS"
   */
  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  /**
   * Decrement the timer by one second, update the display,
   * and stop when reaching zero.
   */
  function tick() {
    totalSeconds--;
    updateDisplay();

    if (totalSeconds <= 0) {
      stop();
      notifyEnd();
    }
  }

  /**
   * Update the timer display element with the current time.
   */
  function updateDisplay() {
    const displayEl = document.getElementById('timer-display');
    if (displayEl) {
      displayEl.textContent = formatTime(totalSeconds);
    }
  }

  /**
   * Notify the user that the timer has completed.
   * Uses a browser alert for simplicity (Requirement 2.6).
   */
  function notifyEnd() {
    alert('Timer completed! Time for a break.');
  }

  /**
   * Start the countdown timer.
   * Begins the interval and disables the Start button.
   */
  function start() {
    if (running) return; // Already running

    running = true;
    intervalId = setInterval(tick, 1000);

    // Update button states (Requirement 2.7)
    const startBtn = document.getElementById('timer-start');
    const stopBtn = document.getElementById('timer-stop');
    if (startBtn) startBtn.disabled = true;
    if (stopBtn) stopBtn.disabled = false;
  }

  /**
   * Pause the countdown timer.
   * Clears the interval and retains the remaining time (Requirement 2.4).
   */
  function stop() {
    if (!running) return;

    running = false;
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }

    // Update button states (Requirement 2.8)
    const startBtn = document.getElementById('timer-start');
    const stopBtn = document.getElementById('timer-stop');
    if (startBtn) startBtn.disabled = false;
    if (stopBtn) stopBtn.disabled = true;
  }

  /**
   * Stop any active countdown and restore the timer to 25:00.
   * (Requirement 2.5)
   */
  function reset() {
    stop();
    totalSeconds = 1500;
    updateDisplay();
  }

  /**
   * Initialize the timer section:
   * - Render "25:00" in the display (Requirement 2.1)
   * - Attach click listeners to Start, Stop, and Reset buttons
   * - Set initial button states
   */
  function init() {
    // Render initial display (Requirement 2.1)
    updateDisplay();

    // Attach event listeners
    const startBtn = document.getElementById('timer-start');
    const stopBtn = document.getElementById('timer-stop');
    const resetBtn = document.getElementById('timer-reset');

    if (startBtn) startBtn.addEventListener('click', start);
    if (stopBtn) stopBtn.addEventListener('click', stop);
    if (resetBtn) resetBtn.addEventListener('click', reset);

    // Set initial button states (Requirement 2.8)
    if (startBtn) startBtn.disabled = false;
    if (stopBtn) stopBtn.disabled = true;
  }

  // Public API — formatTime is exposed for testing
  return { init, formatTime };
})();

// ============================================================
// todoModule — Revealing Module Pattern
// CRUD task management with validation and edit support.
// Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8
// ============================================================

const todoModule = (function () {
  // Module-scope state
  let tasks = [];
  let editingId = null;

  // ---- Pure helpers ----

  /**
   * Return false for empty or whitespace-only strings, true otherwise.
   * @param {string} text
   * @returns {boolean}
   */
  function validate(text) {
    return typeof text === 'string' && text.trim().length > 0;
  }

  // ---- Rendering ----

  /**
   * Re-render the entire task list into #todo-list.
   * Requirements: 3.1, 3.2, 3.6, 3.9, 3.10
   */
  function renderList() {
    const listEl = document.getElementById('todo-list');
    if (!listEl) return;

    // Clear current contents (Requirement 3.9)
    listEl.innerHTML = '';

    tasks.forEach(function (task) {
      const li = document.createElement('li');

      // Apply strikethrough styling when completed (Requirement 3.6 / Req 5.2)
      if (task.completed) {
        li.classList.add('completed');
      }

      // --- Checkbox ---
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = task.completed;
      checkbox.addEventListener('change', function () {
        toggleTask(task.id);
      });

      // --- Text span ---
      const textSpan = document.createElement('span');
      textSpan.className = 'todo-text';
      textSpan.textContent = task.text;

      // --- Inline edit input ---
      const editInput = document.createElement('input');
      editInput.type = 'text';
      editInput.className = 'edit-input';
      editInput.value = task.text;
      // Show only when this task is in edit mode
      editInput.style.display = (editingId === task.id) ? 'inline' : 'none';
      // Allow confirming edit with Enter key
      editInput.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          confirmEdit(task.id, editInput.value);
        } else if (e.key === 'Escape') {
          cancelEdit(task.id);
        }
      });

      // --- Edit button (hidden while in edit mode for this task) ---
      const editBtn = document.createElement('button');
      editBtn.textContent = 'Edit';
      editBtn.style.display = (editingId === task.id) ? 'none' : 'inline';
      editBtn.addEventListener('click', function () {
        beginEdit(task.id);
      });

      // --- Save button (shown only in edit mode) ---
      const saveBtn = document.createElement('button');
      saveBtn.textContent = 'Save';
      saveBtn.style.display = (editingId === task.id) ? 'inline' : 'none';
      saveBtn.addEventListener('click', function () {
        confirmEdit(task.id, editInput.value);
      });

      // --- Cancel button (shown only in edit mode) ---
      const cancelBtn = document.createElement('button');
      cancelBtn.textContent = 'Cancel';
      cancelBtn.style.display = (editingId === task.id) ? 'inline' : 'none';
      cancelBtn.addEventListener('click', function () {
        cancelEdit(task.id);
      });

      // --- Delete button ---
      const deleteBtn = document.createElement('button');
      deleteBtn.textContent = 'Delete';
      deleteBtn.addEventListener('click', function () {
        deleteTask(task.id);
      });

      // Assemble the <li>
      li.appendChild(checkbox);
      li.appendChild(textSpan);
      li.appendChild(editInput);
      li.appendChild(editBtn);
      li.appendChild(saveBtn);
      li.appendChild(cancelBtn);
      li.appendChild(deleteBtn);

      listEl.appendChild(li);
    });
  }

  // ---- CRUD operations ----

  /**
   * Create a new Task, append to in-memory array, persist, and re-render.
   * Silently ignores calls where text is empty or whitespace-only.
   * @param {string} text
   */
  function addTask(text) {
    if (!validate(text)) return;

    const task = {
      id: (typeof crypto !== 'undefined' && crypto.randomUUID)
        ? crypto.randomUUID()
        : Date.now().toString(),
      text: text.trim(),
      completed: false,
    };

    tasks.push(task);
    storageModule.saveTasks(tasks);
    renderList();
  }

  /**
   * Remove the task with the given id, persist, and re-render.
   * @param {string} id
   */
  function deleteTask(id) {
    tasks = tasks.filter(function (t) { return t.id !== id; });
    storageModule.saveTasks(tasks);
    renderList();
  }

  /**
   * Flip the completed boolean on the matching task, persist, and re-render.
   * @param {string} id
   */
  function toggleTask(id) {
    tasks = tasks.map(function (t) {
      return t.id === id ? Object.assign({}, t, { completed: !t.completed }) : t;
    });
    storageModule.saveTasks(tasks);
    renderList();
  }

  // ---- Edit operations ----

  /**
   * Enter edit mode for the task with the given id.
   * Cancels any currently open edit first.
   * @param {string} id
   */
  function beginEdit(id) {
    editingId = id;
    renderList();
  }

  /**
   * Confirm an in-progress edit.
   * If newText is empty or whitespace-only, the change is discarded and the
   * original task text is preserved (Requirement 3.5).
   * @param {string} id
   * @param {string} newText
   */
  function confirmEdit(id, newText) {
    if (validate(newText)) {
      tasks = tasks.map(function (t) {
        return t.id === id ? Object.assign({}, t, { text: newText.trim() }) : t;
      });
      storageModule.saveTasks(tasks);
    }
    // Whether the edit was accepted or discarded, leave edit mode
    editingId = null;
    renderList();
  }

  /**
   * Cancel an in-progress edit without saving.
   * @param {string} id
   */
  function cancelEdit(id) { // eslint-disable-line no-unused-vars
    editingId = null;
    renderList();
  }

  /**
   * Initialise the todo section: load tasks from storage, render, attach listeners.
   * Requirements: 3.1, 3.2, 3.9, 3.10
   */
  function init() {
    // Load tasks from localStorage (Requirement 3.9)
    tasks = storageModule.loadTasks();
    renderList();

    // Attach submit listener to the add-task form
    const inputEl = document.getElementById('todo-input');
    const submitBtn = document.getElementById('todo-submit');
    const validationMsg = document.getElementById('todo-validation');

    if (!inputEl || !submitBtn) return;

    // Handle form submission
    const handleSubmit = function () {
      const text = inputEl.value;

      // Validate input (Requirement 3.2)
      if (!validate(text)) {
        // Show validation error
        if (validationMsg) {
          validationMsg.textContent = 'Task description cannot be empty or whitespace only.';
          validationMsg.style.display = 'block';
        }
        inputEl.focus();
        return;
      }

      // Valid submission — add task
      addTask(text);
      inputEl.value = '';
      // Hide validation message
      if (validationMsg) {
        validationMsg.textContent = '';
        validationMsg.style.display = 'none';
      }
    };

    // Click event on submit button
    submitBtn.addEventListener('click', handleSubmit);

    // Enter key in input field
    inputEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
      }
    });
  }

  // Public API
  // init() is the only public surface for normal use.
  // _test exposes pure-function helpers to the test runner without touching the DOM.
  return {
    init,
    _test: {
      validate,
      addTask,
      deleteTask,
      toggleTask,
      beginEdit,
      confirmEdit,
      cancelEdit,
      getTasks: function () { return tasks; },
      setTasks: function (arr) { tasks = arr; },
    },
  };
})();

// ------------------------------------------------------------
// Update Node.js / test-runner export to include todoModule
// ------------------------------------------------------------
if (typeof module !== 'undefined' && typeof module.exports !== 'undefined') {
  module.exports = { storageModule, greetingModule, timerModule, todoModule };
}
