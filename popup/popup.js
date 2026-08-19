/**
 * GitPulse - Developer Dashboard & Productivity Companion
 * Core Application Logic
 */

// Storage Abstraction (chrome.storage.local with localStorage fallback)
const Storage = {
  async get(key, defaultValue = null) {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      return new Promise((resolve) => {
        chrome.storage.local.get([key], (res) => {
          resolve(res[key] !== undefined ? res[key] : defaultValue);
        });
      });
    }
    try {
      const val = localStorage.getItem(key);
      return val ? JSON.parse(val) : defaultValue;
    } catch {
      return defaultValue;
    }
  },

  async set(key, value) {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      return new Promise((resolve) => {
        chrome.storage.local.set({ [key]: value }, resolve);
      });
    }
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn('Storage set error:', e);
    }
  }
};

// UI Helper: Toast Notification
function showToast(msg = 'Copied to clipboard!') {
  const toast = document.getElementById('app-toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.remove('hidden');
  clearTimeout(toast._timeout);
  toast._timeout = setTimeout(() => {
    toast.classList.add('hidden');
  }, 2200);
}

// Copy Helper
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast('Copied to clipboard!');
  } catch (err) {
    // Fallback
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast('Copied to clipboard!');
  }
}

// Web Audio API Synthesizer Chime
function playChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    
    // Play two pleasant tones
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(587.33, now); // D5
    gain1.gain.setValueAtTime(0.15, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.5);

    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(880.00, now + 0.15); // A5
    gain2.gain.setValueAtTime(0.15, now + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.15);
    osc2.stop(now + 0.8);
  } catch (e) {
    console.log('Audio disabled or blocked:', e);
  }
}

// Simple Markdown Parser (Client-side)
function parseMarkdown(md) {
  if (!md) return '<p class="text-muted">Empty note...</p>';
  
  let html = md
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // Code blocks
  html = html.replace(/```([a-z]*)\n([\s\S]*?)```/g, '<pre><code>$2</code></pre>');
  
  // Headers
  html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
  
  // Bold / Italic
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
  
  // Inline Code
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  
  // Blockquotes
  html = html.replace(/^\> (.*$)/gim, '<blockquote>$1</blockquote>');
  
  // Unordered list items
  html = html.replace(/^\- (.*$)/gim, '<li>$1</li>');
  html = html.replace(/(<li>[\s\S]*?<\/li>)/g, '<ul>$1</ul>');
  
  // Links
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  
  // Paragraphs / Linebreaks
  html = html.replace(/\n\n/g, '</p><p>');
  html = html.replace(/\n/g, '<br>');

  return `<p>${html}</p>`;
}

// ----------------------------------------------------
// TAB NAVIGATION
// ----------------------------------------------------
function initTabs() {
  const tabs = document.querySelectorAll('.nav-tab');
  const panes = document.querySelectorAll('.tab-pane');

  tabs.forEach(tab => {
    tab.addEventListener('click', async () => {
      const targetId = tab.getAttribute('data-tab');
      tabs.forEach(t => t.classList.remove('active'));
      panes.forEach(p => p.classList.remove('active'));

      tab.classList.add('active');
      const targetPane = document.getElementById(targetId);
      if (targetPane) targetPane.classList.add('active');

      await Storage.set('active_tab', targetId);
    });
  });
}

// ----------------------------------------------------
// TAB 1: GITHUB PULSE
// ----------------------------------------------------
async function fetchGitHubData(username, token = '') {
  if (!username) return;
  const user = username.trim();
  const loading = document.getElementById('gh-loading');
  const error = document.getElementById('gh-error');
  const dataView = document.getElementById('gh-data');
  const errorMsg = document.getElementById('gh-error-msg');

  loading.classList.remove('hidden');
  error.classList.add('hidden');
  dataView.classList.add('hidden');

  const headers = { 'Accept': 'application/vnd.github.v3+json' };
  if (token) {
    headers['Authorization'] = `token ${token.trim()}`;
  }

  try {
    // 1. User Info
    const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}`, { headers });
    if (!userRes.ok) {
      if (userRes.status === 404) throw new Error(`GitHub user '${user}' not found`);
      if (userRes.status === 403) throw new Error('API rate limit exceeded. Add a token in Settings!');
      throw new Error(`GitHub API error (${userRes.status})`);
    }
    const userData = await userRes.json();

    // 2. User Repos
    const reposRes = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}/repos?sort=updated&per_page=6`, { headers });
    const reposData = reposRes.ok ? await reposRes.json() : [];

    // 3. User Events (Recent Activity)
    const eventsRes = await fetch(`https://api.github.com/users/${encodeURIComponent(user)}/events/public?per_page=5`, { headers });
    const eventsData = eventsRes.ok ? await eventsRes.json() : [];

    renderGitHubData(userData, reposData, eventsData);
    await Storage.set('last_gh_user', user);
  } catch (err) {
    errorMsg.textContent = err.message || 'Error fetching GitHub data';
    error.classList.remove('hidden');
  } finally {
    loading.classList.add('hidden');
  }
}

function renderGitHubData(user, repos, events) {
  const dataView = document.getElementById('gh-data');
  dataView.classList.remove('hidden');

  // Profile Card
  document.getElementById('gh-avatar').src = user.avatar_url || '';
  document.getElementById('gh-name').textContent = user.name || user.login;
  document.getElementById('gh-login').textContent = `@${user.login}`;
  document.getElementById('gh-bio').textContent = user.bio || 'No bio provided.';
  document.getElementById('gh-profile-link').href = user.html_url;

  // Stats
  document.getElementById('gh-repos').textContent = user.public_repos || 0;
  document.getElementById('gh-followers').textContent = user.followers || 0;
  document.getElementById('gh-gists').textContent = user.public_gists || 0;

  // Stars calculation across fetched repos
  const totalStars = repos.reduce((acc, r) => acc + (r.stargazers_count || 0), 0);
  document.getElementById('gh-stars').textContent = totalStars;

  // Render Repos
  const reposContainer = document.getElementById('gh-repos-list');
  reposContainer.innerHTML = '';
  if (!repos || repos.length === 0) {
    reposContainer.innerHTML = '<p class="text-dim" style="font-size:11px;">No public repositories.</p>';
  } else {
    repos.forEach(repo => {
      const a = document.createElement('a');
      a.className = 'repo-item';
      a.href = repo.html_url;
      a.target = '_blank';
      a.innerHTML = `
        <div class="repo-header">
          <span class="repo-name">${repo.name}</span>
          <span class="repo-stars">★ ${repo.stargazers_count}</span>
        </div>
        <p class="repo-desc">${repo.description || 'No description'}</p>
      `;
      reposContainer.appendChild(a);
    });
  }

  // Render Events
  const eventsContainer = document.getElementById('gh-events-list');
  eventsContainer.innerHTML = '';
  if (!events || events.length === 0) {
    eventsContainer.innerHTML = '<p class="text-dim" style="font-size:11px;">No recent public activity.</p>';
  } else {
    events.forEach(evt => {
      const item = document.createElement('div');
      item.className = 'event-item';
      const eventType = evt.type.replace('Event', '');
      const repoName = evt.repo ? evt.repo.name : '';
      item.innerHTML = `
        <span class="event-badge">${eventType}</span>
        <span class="event-text">${repoName}</span>
      `;
      eventsContainer.appendChild(item);
    });
  }
}

// ----------------------------------------------------
// TAB 2: SCRATCHPAD & MARKDOWN
// ----------------------------------------------------
function initScratchpad() {
  const input = document.getElementById('scratchpad-input');
  const preview = document.getElementById('scratchpad-preview');
  const btnEdit = document.getElementById('btn-toggle-preview');
  const btnPreview = document.getElementById('btn-show-preview');
  const stats = document.getElementById('note-stats');
  const saveStatus = document.getElementById('save-status');

  let debounceTimer = null;

  function updateStats() {
    const val = input.value;
    const words = val.trim() ? val.trim().split(/\s+/).length : 0;
    const chars = val.length;
    stats.textContent = `${words} words | ${chars} chars`;
  }

  input.addEventListener('input', () => {
    saveStatus.textContent = 'Saving...';
    saveStatus.style.color = 'var(--text-muted)';
    updateStats();

    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(async () => {
      await Storage.set('scratchpad_content', input.value);
      saveStatus.textContent = 'Saved';
      saveStatus.style.color = 'var(--accent-success)';
    }, 400);
  });

  // Switch to Edit Mode
  btnEdit.addEventListener('click', () => {
    btnEdit.classList.add('active');
    btnPreview.classList.remove('active');
    input.classList.remove('hidden');
    preview.classList.add('hidden');
  });

  // Switch to Preview Mode
  btnPreview.addEventListener('click', () => {
    btnPreview.classList.add('active');
    btnEdit.classList.remove('active');
    preview.innerHTML = parseMarkdown(input.value);
    input.classList.add('hidden');
    preview.classList.remove('hidden');
  });

  // Copy Note
  document.getElementById('btn-copy-note').addEventListener('click', () => {
    copyText(input.value);
  });

  // Download Note (.md)
  document.getElementById('btn-download-note').addEventListener('click', () => {
    const blob = new Blob([input.value], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gitpulse-note-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Markdown downloaded!');
  });

  // Clear Note
  document.getElementById('btn-clear-note').addEventListener('click', async () => {
    if (confirm('Clear scratchpad?')) {
      input.value = '';
      preview.innerHTML = '';
      updateStats();
      await Storage.set('scratchpad_content', '');
      showToast('Scratchpad cleared');
    }
  });

  // Load saved scratchpad
  Storage.get('scratchpad_content', '').then(val => {
    if (val) {
      input.value = val;
      updateStats();
    }
  });
}

// ----------------------------------------------------
// TAB 3: DEVELOPER TOOLS
// ----------------------------------------------------
function initDevTools() {
  // Sub-tab switching
  const toolBtns = document.querySelectorAll('.tool-btn');
  const toolViews = document.querySelectorAll('.tool-view');

  toolBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tool = btn.getAttribute('data-tool');
      toolBtns.forEach(b => b.classList.remove('active'));
      toolViews.forEach(v => v.classList.add('hidden'));

      btn.classList.add('active');
      const targetView = document.getElementById(`tool-view-${tool}`);
      if (targetView) targetView.classList.remove('hidden');
    });
  });

  // 1. JSON Tool
  const jsonInput = document.getElementById('tool-input-json');
  const jsonError = document.getElementById('tool-json-error');

  document.getElementById('btn-format-json').addEventListener('click', () => {
    jsonError.classList.add('hidden');
    try {
      if (!jsonInput.value.trim()) return;
      const parsed = JSON.parse(jsonInput.value);
      jsonInput.value = JSON.stringify(parsed, null, 2);
      showToast('JSON Formatted!');
    } catch (e) {
      jsonError.textContent = `Invalid JSON: ${e.message}`;
      jsonError.classList.remove('hidden');
    }
  });

  document.getElementById('btn-minify-json').addEventListener('click', () => {
    jsonError.classList.add('hidden');
    try {
      if (!jsonInput.value.trim()) return;
      const parsed = JSON.parse(jsonInput.value);
      jsonInput.value = JSON.stringify(parsed);
      showToast('JSON Minified!');
    } catch (e) {
      jsonError.textContent = `Invalid JSON: ${e.message}`;
      jsonError.classList.remove('hidden');
    }
  });

  document.getElementById('btn-copy-tool-out').addEventListener('click', () => {
    if (jsonInput.value) copyText(jsonInput.value);
  });

  // 2. Base64 Tool
  const b64Input = document.getElementById('tool-input-b64');
  document.getElementById('btn-b64-encode').addEventListener('click', () => {
    try {
      const encoded = btoa(unescape(encodeURIComponent(b64Input.value)));
      b64Input.value = encoded;
      showToast('Encoded to Base64!');
    } catch (e) {
      showToast('Encoding error');
    }
  });

  document.getElementById('btn-b64-decode').addEventListener('click', () => {
    try {
      const decoded = decodeURIComponent(escape(atob(b64Input.value)));
      b64Input.value = decoded;
      showToast('Decoded Base64!');
    } catch (e) {
      showToast('Invalid Base64 input');
    }
  });

  document.getElementById('btn-b64-copy').addEventListener('click', () => {
    if (b64Input.value) copyText(b64Input.value);
  });

  // 3. URL Tool
  const urlInput = document.getElementById('tool-input-url');
  document.getElementById('btn-url-encode').addEventListener('click', () => {
    urlInput.value = encodeURIComponent(urlInput.value);
    showToast('URI Encoded!');
  });
  document.getElementById('btn-url-decode').addEventListener('click', () => {
    try {
      urlInput.value = decodeURIComponent(urlInput.value);
      showToast('URI Decoded!');
    } catch (e) {
      showToast('URI decode error');
    }
  });
  document.getElementById('btn-url-copy').addEventListener('click', () => {
    if (urlInput.value) copyText(urlInput.value);
  });

  // 4. UUID Tool
  function generateUUID() {
    if (crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  const uuidOutput = document.getElementById('tool-output-uuid');
  document.getElementById('btn-gen-uuid').addEventListener('click', () => {
    const uuid = generateUUID();
    uuidOutput.value = uuid;
    copyText(uuid);
  });

  document.getElementById('btn-gen-uuid-bulk').addEventListener('click', () => {
    const list = Array.from({ length: 5 }, () => generateUUID()).join('\n');
    uuidOutput.value = list;
    copyText(list);
  });

  // 5. Timestamp Tool
  const epochVal = document.getElementById('current-epoch-val');
  function updateLiveEpoch() {
    if (epochVal) {
      epochVal.textContent = Math.floor(Date.now() / 1000);
    }
  }
  setInterval(updateLiveEpoch, 1000);
  updateLiveEpoch();

  document.getElementById('btn-copy-epoch').addEventListener('click', () => {
    copyText(Math.floor(Date.now() / 1000).toString());
  });

  const epochInput = document.getElementById('epoch-input');
  const epochResult = document.getElementById('epoch-result');
  document.getElementById('btn-convert-epoch').addEventListener('click', () => {
    const val = epochInput.value.trim();
    if (!val) return;
    let ts = Number(val);
    if (isNaN(ts)) {
      showToast('Invalid epoch number');
      return;
    }
    // If timestamp in seconds (10 digits), multiply by 1000
    if (ts < 1e11) ts *= 1000;

    const date = new Date(ts);
    if (isNaN(date.getTime())) {
      showToast('Invalid date');
      return;
    }

    document.getElementById('epoch-utc').textContent = date.toUTCString();
    document.getElementById('epoch-local').textContent = date.toLocaleString();
    
    // Relative format
    const diffSec = Math.round((Date.now() - ts) / 1000);
    let rel = '';
    if (Math.abs(diffSec) < 60) rel = `${diffSec}s ago`;
    else if (Math.abs(diffSec) < 3600) rel = `${Math.round(diffSec / 60)} mins ago`;
    else if (Math.abs(diffSec) < 86400) rel = `${Math.round(diffSec / 3600)} hours ago`;
    else rel = `${Math.round(diffSec / 86400)} days ago`;

    document.getElementById('epoch-rel').textContent = rel;
    epochResult.classList.remove('hidden');
  });
}

// ----------------------------------------------------
// TAB 4: POMODORO TIMER
// ----------------------------------------------------
function initPomodoro() {
  let timerInterval = null;
  let totalSeconds = 25 * 60;
  let remainingSeconds = 25 * 60;
  let isRunning = false;
  let currentMode = 'work'; // work, short, long
  const fullCircumference = 534; // 2 * PI * 85

  const display = document.getElementById('timer-display');
  const progressCircle = document.getElementById('timer-progress');
  const btnToggle = document.getElementById('btn-timer-toggle');
  const btnReset = document.getElementById('btn-timer-reset');
  const statusText = document.getElementById('timer-status-text');
  const modeBtns = document.querySelectorAll('.pomo-mode-btn');
  const pomoCountDisplay = document.getElementById('pomo-count');

  function renderTimer() {
    const mins = Math.floor(remainingSeconds / 60);
    const secs = remainingSeconds % 60;
    display.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

    const fraction = remainingSeconds / totalSeconds;
    const offset = fullCircumference * (1 - fraction);
    progressCircle.style.strokeDashoffset = offset;
  }

  function setMode(mode) {
    currentMode = mode;
    modeBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-mode') === mode));

    if (mode === 'work') {
      totalSeconds = 25 * 60;
      statusText.textContent = 'Focus Session';
    } else if (mode === 'short') {
      totalSeconds = 5 * 60;
      statusText.textContent = 'Short Break';
    } else {
      totalSeconds = 15 * 60;
      statusText.textContent = 'Long Break';
    }

    resetTimer();
  }

  function resetTimer() {
    clearInterval(timerInterval);
    isRunning = false;
    remainingSeconds = totalSeconds;
    btnToggle.textContent = 'Start';
    renderTimer();
  }

  async function completeSession() {
    clearInterval(timerInterval);
    isRunning = false;
    btnToggle.textContent = 'Start';

    const soundEnabled = await Storage.get('setting_sound', true);
    if (soundEnabled) playChime();

    if (currentMode === 'work') {
      const count = (await Storage.get('pomo_completed_today', 0)) + 1;
      await Storage.set('pomo_completed_today', count);
      pomoCountDisplay.textContent = count;
      showToast('🎉 Focus session completed! Take a break.');
    } else {
      showToast('☕ Break finished! Ready to work?');
    }
    renderTimer();
  }

  btnToggle.addEventListener('click', () => {
    if (isRunning) {
      clearInterval(timerInterval);
      isRunning = false;
      btnToggle.textContent = 'Resume';
    } else {
      isRunning = true;
      btnToggle.textContent = 'Pause';
      timerInterval = setInterval(() => {
        if (remainingSeconds > 0) {
          remainingSeconds--;
          renderTimer();
        } else {
          completeSession();
        }
      }, 1000);
    }
  });

  btnReset.addEventListener('click', resetTimer);

  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      setMode(btn.getAttribute('data-mode'));
    });
  });

  // Load completed count
  Storage.get('pomo_completed_today', 0).then(c => {
    pomoCountDisplay.textContent = c;
  });

  renderTimer();
}

// ----------------------------------------------------
// TAB 5: SETTINGS & THEME
// ----------------------------------------------------
async function initSettings() {
  const defaultUserInput = document.getElementById('setting-default-user');
  const tokenInput = document.getElementById('setting-gh-token');
  const soundToggle = document.getElementById('setting-sound-toggle');
  const btnSave = document.getElementById('btn-save-settings');
  const saveToast = document.getElementById('settings-save-alert');
  const themeToggle = document.getElementById('btn-theme-toggle');

  // Load settings
  defaultUserInput.value = await Storage.get('setting_default_user', 'renamedowner');
  tokenInput.value = await Storage.get('setting_gh_token', '');
  soundToggle.checked = await Storage.get('setting_sound', true);

  btnSave.addEventListener('click', async () => {
    await Storage.set('setting_default_user', defaultUserInput.value.trim());
    await Storage.set('setting_gh_token', tokenInput.value.trim());
    await Storage.set('setting_sound', soundToggle.checked);

    saveToast.classList.remove('hidden');
    setTimeout(() => saveToast.classList.add('hidden'), 2000);
    showToast('Preferences saved!');
  });

  // Theme switcher
  const savedTheme = await Storage.get('theme', 'dark');
  document.body.className = savedTheme === 'light' ? 'theme-light' : 'theme-dark';

  themeToggle.addEventListener('click', async () => {
    const isLight = document.body.classList.contains('theme-light');
    const newTheme = isLight ? 'dark' : 'light';
    document.body.className = newTheme === 'light' ? 'theme-light' : 'theme-dark';
    await Storage.set('theme', newTheme);
  });
}

// ----------------------------------------------------
// INITIALIZATION
// ----------------------------------------------------
document.addEventListener('DOMContentLoaded', async () => {
  initTabs();
  initScratchpad();
  initDevTools();
  initPomodoro();
  await initSettings();

  // GitHub Search triggers
  const ghInput = document.getElementById('gh-user-input');
  const ghBtn = document.getElementById('gh-fetch-btn');

  async function triggerSearch() {
    const token = await Storage.get('setting_gh_token', '');
    const user = ghInput.value.trim() || await Storage.get('setting_default_user', 'renamedowner');
    if (user) {
      ghInput.value = user;
      fetchGitHubData(user, token);
    }
  }

  ghBtn.addEventListener('click', triggerSearch);
  ghInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') triggerSearch();
  });

  // Auto-fetch default/last user on startup
  const lastUser = await Storage.get('last_gh_user', null);
  const defaultUser = await Storage.get('setting_default_user', 'renamedowner');
  const initialUser = lastUser || defaultUser;
  if (initialUser) {
    ghInput.value = initialUser;
    triggerSearch();
  }

  // Restore active tab
  const activeTab = await Storage.get('active_tab', 'tab-github');
  const tabBtn = document.querySelector(`.nav-tab[data-tab="${activeTab}"]`);
  if (tabBtn) tabBtn.click();
});
