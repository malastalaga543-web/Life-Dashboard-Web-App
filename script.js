/* ═══════════════════════════════════════
   LIFEOS — SCRIPT.JS
   All logic, scoring, rendering
═══════════════════════════════════════ */

'use strict';

// ── STATE ──────────────────────────────
let tasks    = [];
let expenses = [];
let goals    = [
  { id: 1, name: 'Learn a new skill', pct: 35 },
  { id: 2, name: 'Read 12 books',     pct: 58 },
  { id: 3, name: 'Save $500',         pct: 20 },
];
let goalIdCounter = 4;

// ── INIT ───────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  renderGoals();
  renderWellnessBreakdown();
  updateAll();

  // Live update on checkboxes
  document.getElementById('habit-list').addEventListener('change', updateAll);

  // Enter key for inputs
  document.getElementById('new-habit-input').addEventListener('keydown', e => { if (e.key === 'Enter') addHabit(); });
  document.getElementById('new-task-input').addEventListener('keydown',  e => { if (e.key === 'Enter') addTask(); });
  document.getElementById('new-goal-input').addEventListener('keydown',  e => { if (e.key === 'Enter') addGoal(); });
  document.getElementById('exp-amount').addEventListener('keydown',      e => { if (e.key === 'Enter') addExpense(); });
});

// ── ADD HABIT ──────────────────────────
function addHabit() {
  const inp = document.getElementById('new-habit-input');
  const val = inp.value.trim();
  if (!val) return;
  const list = document.getElementById('habit-list');
  const label = document.createElement('label');
  label.className = 'habit-item';
  label.innerHTML = `<input type="checkbox" data-habit="${escHtml(val)}" /> ${escHtml(val)}`;
  label.querySelector('input').addEventListener('change', updateAll);
  list.appendChild(label);
  inp.value = '';
  updateAll();
}

// ── ADD TASK ───────────────────────────
function addTask() {
  const inp = document.getElementById('new-task-input');
  const val = inp.value.trim();
  if (!val) return;
  const id = Date.now();
  tasks.push({ id, text: val, done: false });
  inp.value = '';
  renderTasks();
  updateAll();
}

function renderTasks() {
  const list = document.getElementById('task-list');
  list.innerHTML = '';
  if (!tasks.length) { list.innerHTML = '<p class="empty-hint">No tasks yet. Add one above.</p>'; return; }
  tasks.forEach(t => {
    const el = document.createElement('div');
    el.className = 'task-item' + (t.done ? ' done' : '');
    el.innerHTML = `
      <input type="checkbox" ${t.done ? 'checked' : ''} style="flex-shrink:0; width:16px; height:16px; cursor:pointer;" />
      <span style="flex:1;">${escHtml(t.text)}</span>
      <span class="task-del" title="Remove">✕</span>
    `;
    el.querySelector('input').addEventListener('change', () => { t.done = !t.done; renderTasks(); updateAll(); });
    el.querySelector('.task-del').addEventListener('click', () => { tasks = tasks.filter(x => x.id !== t.id); renderTasks(); updateAll(); });
    list.appendChild(el);
  });
}

// ── ADD EXPENSE ────────────────────────
function addExpense() {
  const name   = document.getElementById('exp-name').value.trim() || 'Item';
  const amount = parseFloat(document.getElementById('exp-amount').value);
  const cat    = document.getElementById('exp-category').value;
  if (!amount || amount <= 0) { flashInput('exp-amount'); return; }
  expenses.push({ id: Date.now(), name, amount, cat });
  document.getElementById('exp-name').value   = '';
  document.getElementById('exp-amount').value = '';
  renderExpenseList();
  updateAll();
}

function renderExpenseList() {
  const list = document.getElementById('expense-list');
  list.innerHTML = '';
  if (!expenses.length) return;
  expenses.forEach(e => {
    const el = document.createElement('div');
    el.className = 'expense-row';
    el.innerHTML = `
      <span>${escHtml(e.name)}</span>
      <span class="exp-cat">${escHtml(e.cat)}</span>
      <span class="exp-amount">$${e.amount.toFixed(2)}</span>
      <span class="exp-del" title="Remove">✕</span>
    `;
    el.querySelector('.exp-del').addEventListener('click', () => { expenses = expenses.filter(x => x.id !== e.id); renderExpenseList(); updateAll(); });
    list.appendChild(el);
  });
}

// ── ADD GOAL ───────────────────────────
function addGoal() {
  const inp = document.getElementById('new-goal-input');
  const val = inp.value.trim();
  if (!val) return;
  goals.push({ id: goalIdCounter++, name: val, pct: 0 });
  inp.value = '';
  renderGoals();
  updateAll();
}

function renderGoals() {
  const list = document.getElementById('goal-list');
  list.innerHTML = '';
  if (!goals.length) { list.innerHTML = '<p class="empty-hint">No goals yet.</p>'; return; }
  goals.forEach(g => {
    const el = document.createElement('div');
    el.className = 'goal-item';
    el.innerHTML = `
      <div class="goal-label-row">
        <span>${escHtml(g.name)}</span>
        <span>
          <span class="goal-pct">${g.pct}%</span>
          <span class="goal-del" title="Remove">✕</span>
        </span>
      </div>
      <div class="goal-slider-wrap">
        <input type="range" min="0" max="100" value="${g.pct}" />
      </div>
    `;
    const slider = el.querySelector('input');
    const pctEl  = el.querySelector('.goal-pct');
    slider.addEventListener('input', () => {
      g.pct = parseInt(slider.value);
      pctEl.textContent = g.pct + '%';
      updateAll();
    });
    el.querySelector('.goal-del').addEventListener('click', () => {
      goals = goals.filter(x => x.id !== g.id);
      renderGoals();
      updateAll();
    });
    list.appendChild(el);
  });
}

// ── WELLNESS ───────────────────────────
function getWellness() {
  const sleep  = parseFloat(document.getElementById('sleep').value);
  const energy = parseFloat(document.getElementById('energy').value);
  const mood   = parseFloat(document.getElementById('mood').value);
  const stress = parseFloat(document.getElementById('stress').value);
  const water  = parseFloat(document.getElementById('water').value);
  return { sleep, energy, mood, stress, water };
}

function renderWellnessBreakdown() {
  const { sleep, energy, mood, stress, water } = getWellness();
  const stressScore = 10 - stress; // invert stress

  const items = [
    { label: 'Sleep',  val: sleep,       max: 12,  pct: (sleep/12)*100,         color: 'var(--teal)',   unit: 'hrs' },
    { label: 'Energy', val: energy,      max: 10,  pct: (energy/10)*100,        color: 'var(--blue)',   unit: '/10' },
    { label: 'Mood',   val: mood,        max: 10,  pct: (mood/10)*100,          color: 'var(--purple)', unit: '/10' },
    { label: 'Stress', val: stressScore, max: 10,  pct: (stressScore/10)*100,   color: stress > 7 ? 'var(--pink)' : 'var(--green)', unit: '' },
    { label: 'Water',  val: water,       max: 12,  pct: (water/12)*100,         color: 'var(--teal)',   unit: ' gl' },
  ];

  const wrap = document.getElementById('wellness-breakdown');
  wrap.innerHTML = items.map(i => `
    <div class="well-row">
      <span class="well-label">${i.label}</span>
      <div class="well-bar-wrap">
        <div class="well-fill" style="width:${i.pct.toFixed(0)}%; background:${i.color};"></div>
      </div>
      <span class="well-val" style="color:${i.color};">${i.label === 'Stress' ? (stress + '/10') : (i.val + i.unit)}</span>
    </div>
  `).join('');
}

// ── MAIN UPDATE ────────────────────────
function updateAll() {
  const habitScore   = calcHabitScore();
  const taskScore    = calcTaskScore();
  const budgetData   = calcBudget();
  const wellnessScore = calcWellnessScore();
  const goalScore    = calcGoalScore();

  // Life score = weighted average
  const lifeScore = Math.round(
    habitScore   * 0.28 +
    taskScore    * 0.22 +
    wellnessScore * 0.25 +
    goalScore    * 0.15 +
    budgetData.score * 0.10
  );

  updateScoreRing(lifeScore);
  updateStatCards(habitScore, taskScore, budgetData, wellnessScore);
  updateHabitBreakdown();
  updateExpenseBreakdown(budgetData);
  updateGoalsBreakdown();
  renderWellnessBreakdown();
  updateInsights(lifeScore, habitScore, taskScore, budgetData, wellnessScore, goalScore);
}

// ── CALC FUNCTIONS ─────────────────────
function calcHabitScore() {
  const all      = document.querySelectorAll('#habit-list input[type="checkbox"]');
  const checked  = document.querySelectorAll('#habit-list input[type="checkbox"]:checked');
  if (!all.length) return 0;
  return Math.round((checked.length / all.length) * 100);
}

function calcTaskScore() {
  if (!tasks.length) return 0;
  const done = tasks.filter(t => t.done).length;
  return Math.round((done / tasks.length) * 100);
}

function calcBudget() {
  const budget = parseFloat(document.getElementById('daily-budget').value) || 50;
  const total  = expenses.reduce((s, e) => s + e.amount, 0);
  const pct    = budget > 0 ? Math.min((total / budget) * 100, 100) : 0;
  const score  = Math.max(0, 100 - pct); // lower spend = higher score
  return { budget, total, pct, score };
}

function calcWellnessScore() {
  const { sleep, energy, mood, stress, water } = getWellness();
  const sleepScore  = Math.min((sleep / 8) * 100, 100);
  const energyScore = (energy / 10) * 100;
  const moodScore   = (mood / 10) * 100;
  const stressScore = ((10 - stress) / 10) * 100;
  const waterScore  = Math.min((water / 8) * 100, 100);
  return Math.round((sleepScore + energyScore + moodScore + stressScore + waterScore) / 5);
}

function calcGoalScore() {
  if (!goals.length) return 0;
  return Math.round(goals.reduce((s, g) => s + g.pct, 0) / goals.length);
}

// ── RENDER SCORE RING ──────────────────
function updateScoreRing(score) {
  const el       = document.getElementById('score-ring-fill');
  const numEl    = document.getElementById('life-score');
  const badgeEl  = document.getElementById('score-badge');
  const insightEl = document.getElementById('score-insight');

  const circumference = 314;
  const offset = circumference - (score / 100) * circumference;
  el.style.strokeDashoffset = offset;

  // Color based on score
  if (score >= 80) {
    el.style.stroke = 'var(--green)';
    el.style.filter = 'drop-shadow(0 0 10px var(--green-glow))';
  } else if (score >= 60) {
    el.style.stroke = 'var(--blue)';
    el.style.filter = 'drop-shadow(0 0 10px var(--blue-glow))';
  } else if (score >= 40) {
    el.style.stroke = 'var(--yellow)';
    el.style.filter = 'drop-shadow(0 0 10px rgba(251,191,36,0.4))';
  } else {
    el.style.stroke = '#f87171';
    el.style.filter = 'drop-shadow(0 0 10px rgba(248,113,113,0.4))';
  }

  numEl.textContent = score;

  const badges = {
    90: ['🏆 Elite', 'var(--green)',  "You're absolutely crushing it today! Outstanding performance across all areas."],
    80: ['⭐ Great', 'var(--green)',  "Really solid day! You're hitting your targets and maintaining strong habits."],
    65: ['💪 Good',  'var(--blue)',   "You're on the right track. A few tweaks and you'll be in the great zone."],
    45: ['📈 Fair',  'var(--yellow)', "Decent start. Focus on your top 2 priorities to boost your score today."],
    0:  ['🌱 Start', '#f87171',       "Your journey begins now. Even small actions build incredible momentum over time."],
  };
  const threshold = Object.keys(badges).reverse().find(k => score >= parseInt(k));
  const [label, color, insight] = badges[threshold];
  badgeEl.textContent = label;
  badgeEl.style.color = color;
  badgeEl.style.background = color.replace(')', ',0.15)').replace('var(', 'rgba(').replace('--green','52,211,153').replace('--blue','79,142,247').replace('--yellow','251,191,36').replace('f87171','248,113,113,');
  badgeEl.style.borderColor = color.replace(')', ',0.35)').replace('var(', 'rgba(').replace('--green','52,211,153').replace('--blue','79,142,247').replace('--yellow','251,191,36');
  insightEl.textContent = insight;
}

// ── STAT CARDS ─────────────────────────
function updateStatCards(habitScore, taskScore, budgetData, wellnessScore) {
  // Habits
  setEl('habit-pct', habitScore + '%');
  setBar('habit-bar', habitScore);

  // Tasks
  const taskDone  = tasks.filter(t => t.done).length;
  const taskTotal = tasks.length;
  setEl('task-pct', taskTotal ? `${taskDone}/${taskTotal}` : '—');
  setBar('task-bar', taskScore);

  // Budget
  const overBudget = budgetData.total > budgetData.budget;
  setEl('budget-status', '$' + budgetData.total.toFixed(2));
  const budgetBar = document.getElementById('budget-bar');
  budgetBar.style.width = budgetData.pct.toFixed(0) + '%';
  if (overBudget) {
    budgetBar.className = 'progress-fill red';
    document.getElementById('stat-budget').style.borderColor = 'rgba(248,113,113,0.3)';
  } else {
    budgetBar.className = 'progress-fill green';
    document.getElementById('stat-budget').style.borderColor = '';
  }

  // Wellness
  setEl('wellness-score', wellnessScore + '%');
  setBar('wellness-bar', wellnessScore);
}

// ── BREAKDOWN RENDERS ──────────────────
function updateHabitBreakdown() {
  const all = document.querySelectorAll('#habit-list input[type="checkbox"]');
  const wrap = document.getElementById('habit-breakdown');
  if (!all.length) { wrap.innerHTML = '<p class="empty-hint">No habits tracked yet.</p>'; return; }
  wrap.innerHTML = Array.from(all).map(cb => {
    const done = cb.checked;
    return `<div class="habit-breakdown-item">
      <span class="hb-dot ${done ? 'done' : 'miss'}"></span>
      <span>${escHtml(cb.dataset.habit)}</span>
      <span class="hb-status ${done ? 'done' : 'miss'}">${done ? '✓ Done' : '— Missed'}</span>
    </div>`;
  }).join('');
}

function updateExpenseBreakdown(budgetData) {
  const wrap    = document.getElementById('expense-breakdown');
  const totRow  = document.getElementById('expense-total-row');
  const totDisp = document.getElementById('expense-total-display');

  if (!expenses.length) {
    wrap.innerHTML = '<p class="empty-hint">No expenses logged yet.</p>';
    totRow.style.display = 'none';
    return;
  }

  // Group by category
  const cats = {};
  expenses.forEach(e => { cats[e.cat] = (cats[e.cat] || 0) + e.amount; });
  const max = Math.max(...Object.values(cats));
  wrap.innerHTML = Object.entries(cats).sort((a,b) => b[1]-a[1]).map(([cat, amt]) => `
    <div class="cat-row">
      <span class="cat-row-label">${escHtml(cat)}</span>
      <div class="cat-bar-wrap">
        <div class="cat-bar-fill" style="width:${((amt/max)*100).toFixed(0)}%;"></div>
      </div>
      <span class="cat-amount">$${amt.toFixed(2)}</span>
    </div>
  `).join('');

  totRow.style.display = 'flex';
  totDisp.textContent  = '$' + budgetData.total.toFixed(2);
  totDisp.style.color  = budgetData.total > budgetData.budget ? '#f87171' : 'var(--yellow)';
}

function updateGoalsBreakdown() {
  const wrap = document.getElementById('goals-breakdown');
  if (!goals.length) { wrap.innerHTML = '<p class="empty-hint">No goals added yet.</p>'; return; }
  wrap.innerHTML = goals.map(g => `
    <div class="goal-breakdown-item">
      <div class="gb-label-row">
        <span>${escHtml(g.name)}</span>
        <span class="gb-pct">${g.pct}%</span>
      </div>
      <div class="gb-bar">
        <div class="gb-fill" style="width:${g.pct}%;"></div>
      </div>
    </div>
  `).join('');
}

// ── INSIGHTS ENGINE ────────────────────
function updateInsights(lifeScore, habitScore, taskScore, budgetData, wellnessScore, goalScore) {
  const insights = [];
  const { sleep, energy, mood, stress, water } = getWellness();

  // Habits
  if (habitScore === 100)    insights.push({ type: 'positive', text: '🔥 Perfect habit day! You completed every single habit — that consistency compounds over time.' });
  else if (habitScore >= 67) insights.push({ type: 'positive', text: `⚡ ${habitScore}% of your habits done — you're building strong momentum. Keep it up!` });
  else if (habitScore > 0)   insights.push({ type: 'warning',  text: `📌 You've done ${habitScore}% of your habits. Push through the rest — the hardest part is starting.` });
  else                        insights.push({ type: 'neutral',  text: '🌅 Start by checking off at least one habit today. Small wins create big change.' });

  // Tasks
  if (tasks.length === 0)       insights.push({ type: 'neutral',  text: '📋 Add some tasks to track your productivity today.' });
  else if (taskScore === 100)   insights.push({ type: 'positive', text: '🎉 All tasks completed! You crushed your to-do list today.' });
  else if (taskScore >= 50)     insights.push({ type: 'positive', text: `✅ ${tasks.filter(t=>t.done).length} of ${tasks.length} tasks done — over halfway there!` });
  else                           insights.push({ type: 'warning',  text: `📋 ${tasks.filter(t=>!t.done).length} tasks still pending. Tackle the hardest one next.` });

  // Budget
  if (expenses.length === 0)                        insights.push({ type: 'neutral', text: '💰 Log your expenses to track your budget and see spending patterns.' });
  else if (budgetData.total > budgetData.budget)    insights.push({ type: 'negative', text: `💸 You've exceeded your $${budgetData.budget} budget by $${(budgetData.total - budgetData.budget).toFixed(2)}. Time to pause spending.` });
  else if (budgetData.pct >= 80)                    insights.push({ type: 'warning',  text: `⚠️ You've used ${budgetData.pct.toFixed(0)}% of your daily budget. Slow down!` });
  else                                               insights.push({ type: 'positive', text: `💚 Budget on track — $${(budgetData.budget - budgetData.total).toFixed(2)} remaining today.` });

  // Wellness
  if (sleep < 6)     insights.push({ type: 'negative', text: `😴 Only ${sleep} hours of sleep! Rest is the foundation of everything — aim for 7–9 hours.` });
  else if (sleep >= 7 && sleep <= 9) insights.push({ type: 'positive', text: `🌙 Great sleep (${sleep} hrs)! Your brain and body will thank you.` });

  if (water < 4)     insights.push({ type: 'warning',  text: `💧 Only ${water} glasses of water. Dehydration impacts energy and focus — drink up!` });
  else if (water >= 8) insights.push({ type: 'positive', text: `💧 Excellent hydration (${water} glasses)! Your body is well-fuelled.` });

  if (stress >= 7)   insights.push({ type: 'negative', text: `😓 High stress level (${stress}/10). Consider a 5-minute breathing exercise or a short walk.` });
  else if (stress <= 3) insights.push({ type: 'positive', text: `😌 Low stress today (${stress}/10) — you're in a great headspace for productivity.` });

  // Goals
  if (goals.length && goalScore >= 60) insights.push({ type: 'positive', text: `🎯 Your goals are ${goalScore}% complete on average — incredible progress!` });
  else if (goals.length && goalScore < 20) insights.push({ type: 'warning', text: `🎯 Goal progress at ${goalScore}%. Update your sliders or take one action toward a goal today.` });

  // Life score summary
  if (lifeScore >= 85)      insights.push({ type: 'positive', text: `🏆 Life Score ${lifeScore}/100 — you're having an elite day. Screenshot this!` });
  else if (lifeScore >= 60) insights.push({ type: 'positive', text: `💪 Life Score ${lifeScore}/100 — solid performance. You're doing great overall.` });

  // Render
  const list = document.getElementById('insights-list');
  if (!insights.length) {
    list.innerHTML = '<li class="insight-item neutral">Keep adding data for personalized insights.</li>';
    return;
  }
  list.innerHTML = insights.slice(0, 6).map(i =>
    `<li class="insight-item ${i.type}">${i.text}</li>`
  ).join('');
}

// ── RESET ──────────────────────────────
function resetAll() {
  if (!confirm('Reset everything? This will clear all your data for today.')) return;

  // Habits — uncheck all
  document.querySelectorAll('#habit-list input[type="checkbox"]').forEach(cb => { cb.checked = false; });

  // Tasks
  tasks = [];
  renderTasks();

  // Expenses
  expenses = [];
  renderExpenseList();

  // Goals back to defaults
  goals = [
    { id: 1, name: 'Learn a new skill', pct: 0 },
    { id: 2, name: 'Read 12 books',     pct: 0 },
    { id: 3, name: 'Save $500',         pct: 0 },
  ];
  goalIdCounter = 4;
  renderGoals();

  // Wellness sliders
  setSlider('sleep',  7);
  setSlider('energy', 7);
  setSlider('mood',   7);
  setSlider('stress', 4);
  setSlider('water',  6);

  // Budget
  document.getElementById('daily-budget').value = '50';

  updateAll();
}

// ── HELPERS ────────────────────────────
function setEl(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

function setBar(id, pct) {
  const el = document.getElementById(id);
  if (el) el.style.width = Math.min(pct, 100) + '%';
}

function setSlider(id, val) {
  const el = document.getElementById(id);
  if (!el) return;
  el.value = val;
  const display = document.getElementById(id + '-val');
  if (display) display.textContent = val;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function flashInput(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.borderColor = '#f87171';
  el.style.boxShadow   = '0 0 0 3px rgba(248,113,113,0.15)';
  setTimeout(() => { el.style.borderColor = ''; el.style.boxShadow = ''; }, 1200);
}
