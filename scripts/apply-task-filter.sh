#!/usr/bin/env bash
set -euo pipefail

# Applies the task filtering feature on the feature/task-filter branch:
# - Backend: GET /api/tasks?status=all|pending|completed
# - Frontend: All / Pending / Completed filter buttons
# - Tests: Automated filtering tests in tests/app.test.js

node - <<'EOF'
const fs = require('fs');
const path = require('path');

const root = process.cwd();

function updateFile(relPath, replacer) {
  const fullPath = path.join(root, relPath);
  const original = fs.readFileSync(fullPath, 'utf8');
  const updated = replacer(original);
  fs.writeFileSync(fullPath, updated, 'utf8');
  console.log(`Updated ${relPath}`);
}

// 1. Update controllers/taskController.js
updateFile('controllers/taskController.js', (content) => {
  if (content.includes('req.query.status')) {
    return content;
  }
  const target = `async function getAllTasks(_req, res, next) {
  try {
    const tasks = await Task.find({}).sort({ createdAt: -1 });
    const counts = buildTaskCounts(tasks);

    return res.status(200).json({
      success: true,
      count: tasks.length,
      counts,
      data: tasks
    });
  } catch (error) {
    return next(error);
  }
}`;
  const replacement = `async function getAllTasks(req, res, next) {
  try {
    const statusFilter = req.query.status;

    if (statusFilter && statusFilter !== 'all' && !VALID_STATUSES.includes(statusFilter)) {
      return res.status(400).json({
        success: false,
        error: 'Filter status must be "all", "pending", or "completed"'
      });
    }

    const query = statusFilter && statusFilter !== 'all' ? { status: statusFilter } : {};
    const tasks = await Task.find(query).sort({ createdAt: -1 });
    const allTasks =
      statusFilter && statusFilter !== 'all'
        ? await Task.find({}).sort({ createdAt: -1 })
        : tasks;
    const counts = buildTaskCounts(allTasks);

    return res.status(200).json({
      success: true,
      filter: statusFilter || 'all',
      count: tasks.length,
      counts,
      data: tasks
    });
  } catch (error) {
    return next(error);
  }
}`;
  if (!content.includes(target)) {
    throw new Error('Could not find expected getAllTasks block in controllers/taskController.js');
  }
  return content.replace(target, replacement);
});

// 2. Update public/index.html
updateFile('public/index.html', (content) => {
  if (content.includes('id="task-filter-bar"')) {
    return content;
  }
  const target = `            <div id="loading-state" class="loading-state hidden">`;
  const replacement = `            <div id="task-filter-bar" class="filter-bar" role="group" aria-label="Filter tasks by status">
              <button type="button" class="filter-btn active" data-filter="all">All</button>
              <button type="button" class="filter-btn" data-filter="pending">Pending</button>
              <button type="button" class="filter-btn" data-filter="completed">Completed</button>
            </div>

            <div id="loading-state" class="loading-state hidden">`;
  if (!content.includes(target)) {
    throw new Error('Could not find expected anchor in public/index.html');
  }
  return content.replace(target, replacement);
});

// 3. Update public/styles.css
updateFile('public/styles.css', (content) => {
  if (content.includes('.filter-bar')) {
    return content;
  }
  return `${content.trimEnd()}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.filter-btn {
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text-muted);
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.filter-btn:hover {
  color: var(--text);
  border-color: var(--primary);
}

.filter-btn.active {
  background: var(--primary);
  border-color: var(--primary);
  color: #ffffff;
}
`;
});

// 4. Update public/script.js
updateFile('public/script.js', (content) => {
  if (content.includes('currentFilter')) {
    return content;
  }
  let updated = content.replace(
    `const state = {
  tasks: [],
  counts: { total: 0, pending: 0, completed: 0 },
  loading: false
};`,
    `const state = {
  tasks: [],
  counts: { total: 0, pending: 0, completed: 0 },
  currentFilter: 'all',
  loading: false
};`
  );

  updated = updated.replace(
    `  taskList: document.getElementById('task-list')
};`,
    `  taskList: document.getElementById('task-list'),
  taskListSubtitle: document.getElementById('task-list-subtitle'),
  filterButtons: document.querySelectorAll('.filter-btn')
};`
  );

  updated = updated.replace(
    `    const response = await fetch('/api/tasks');`,
    `    const query = state.currentFilter !== 'all' ? \`?status=\${encodeURIComponent(state.currentFilter)}\` : '';
    const response = await fetch(\`/api/tasks\${query}\`);`
  );

  updated = `${updated.trimEnd()}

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
`;
  return updated;
});

// 5. Update tests/app.test.js with task filtering tests
updateFile('tests/app.test.js', (content) => {
  if (content.includes('GET /api/tasks?status=pending')) {
    return content;
  }
  const anchor = `\n});\n`;
  const extraTests = `
  it('GET /api/tasks?status=pending|completed|all filters tasks by status', async () => {
    const allRes = await request(app).get('/api/tasks?status=all');
    assert.equal(allRes.status, 200);
    assert.equal(allRes.body.filter, 'all');
    assert.equal(allRes.body.data.length, 2);

    const pendingRes = await request(app).get('/api/tasks?status=pending');
    assert.equal(pendingRes.status, 200);
    assert.equal(pendingRes.body.filter, 'pending');
    assert.equal(pendingRes.body.data.length, 1);
    assert.equal(pendingRes.body.data[0].status, 'pending');
    assert.deepEqual(pendingRes.body.counts, { total: 2, completed: 1, pending: 1 });

    const completedRes = await request(app).get('/api/tasks?status=completed');
    assert.equal(completedRes.status, 200);
    assert.equal(completedRes.body.filter, 'completed');
    assert.equal(completedRes.body.data.length, 1);
    assert.equal(completedRes.body.data[0].status, 'completed');

    const invalidFilterRes = await request(app).get('/api/tasks?status=invalid');
    assert.equal(invalidFilterRes.status, 400);
    assert.equal(invalidFilterRes.body.success, false);
  });
});
`;
  if (!content.endsWith(anchor)) {
    throw new Error('Could not find closing block in tests/app.test.js');
  }
  return content.slice(0, -anchor.length) + extraTests;
});

console.log('Task filtering feature applied successfully.');
EOF
