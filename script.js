const windows = [...document.querySelectorAll('[data-window]')];
const startMenu = document.getElementById('start-menu');
const startButton = document.getElementById('start-button');
const toast = document.getElementById('toast');
let zIndex = 10;
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 2200);
}

function openWindow(name) {
  const app = document.querySelector(`[data-window="${name}"]`);
  if (!app) return;
  app.hidden = false;
  app.classList.remove('minimized');
  app.style.zIndex = String(++zIndex);
  app.querySelector('.window-titlebar')?.focus({ preventScroll: true });
  startMenu.hidden = true;
  startButton.setAttribute('aria-expanded', 'false');
  updateTaskbar();
}

function updateTaskbar() {
  document.querySelectorAll('.taskbar-app[data-open]').forEach(button => {
    const app = document.querySelector(`[data-window="${button.dataset.open}"]`);
    button.classList.toggle('active', Boolean(app && !app.hidden && !app.classList.contains('minimized')));
  });
}

document.querySelectorAll('[data-open]').forEach(button => {
  button.addEventListener('click', () => {
    const app = document.querySelector(`[data-window="${button.dataset.open}"]`);
    if (button.classList.contains('taskbar-app') && app && !app.hidden && !app.classList.contains('minimized')) {
      app.classList.add('minimized');
      updateTaskbar();
      return;
    }
    openWindow(button.dataset.open);
  });
});

document.querySelectorAll('.window').forEach(app => {
  app.addEventListener('pointerdown', () => { app.style.zIndex = String(++zIndex); });
  app.querySelectorAll('[data-action]').forEach(control => {
    control.addEventListener('click', () => {
      const action = control.dataset.action;
      if (action === 'close') app.hidden = true;
      if (action === 'minimize') app.classList.add('minimized');
      if (action === 'maximize') app.classList.toggle('maximized');
      updateTaskbar();
    });
  });

  const titlebar = app.querySelector('[data-drag-handle]');
  let drag = null;
  titlebar.addEventListener('pointerdown', event => {
    if (event.target.closest('.window-controls') || app.classList.contains('maximized') || window.matchMedia('(max-width: 620px)').matches) return;
    drag = { x: event.clientX - app.offsetLeft, y: event.clientY - app.offsetTop };
    titlebar.setPointerCapture(event.pointerId);
  });
  titlebar.addEventListener('pointermove', event => {
    if (!drag) return;
    const maxX = window.innerWidth - app.offsetWidth;
    const maxY = window.innerHeight - app.offsetHeight - 52;
    app.style.left = `${Math.max(0, Math.min(maxX, event.clientX - drag.x))}px`;
    app.style.top = `${Math.max(48, Math.min(maxY, event.clientY - drag.y))}px`;
  });
  titlebar.addEventListener('pointerup', () => { drag = null; });
  titlebar.addEventListener('pointercancel', () => { drag = null; });
});

startButton.addEventListener('click', () => {
  startMenu.hidden = !startMenu.hidden;
  startButton.setAttribute('aria-expanded', String(!startMenu.hidden));
  if (!startMenu.hidden) document.getElementById('app-search').focus();
});

document.addEventListener('pointerdown', event => {
  if (startMenu.hidden || startMenu.contains(event.target) || startButton.contains(event.target)) return;
  startMenu.hidden = true;
  startButton.setAttribute('aria-expanded', 'false');
});

document.querySelector('[data-start-search]').addEventListener('click', () => {
  startMenu.hidden = false;
  startButton.setAttribute('aria-expanded', 'true');
  document.getElementById('app-search').focus();
});

const appSearch = document.getElementById('app-search');
appSearch.addEventListener('input', () => {
  const query = appSearch.value.trim().toLowerCase();
  document.querySelectorAll('.pinned-apps button,.start-recommend button').forEach(item => {
    item.hidden = query.length > 0 && !item.textContent.toLowerCase().includes(query);
  });
  document.querySelectorAll('.project-item').forEach(item => {
    item.hidden = query.length > 0 && !item.textContent.toLowerCase().includes(query);
  });
  if (query && [...document.querySelectorAll('.project-item')].some(item => !item.hidden)) {
    document.querySelector('.projects-window').dataset.searchResults = query;
  }
});

const projectStatus = document.getElementById('project-status');
const categoryButtons = document.querySelectorAll('[data-category]');
categoryButtons.forEach(button => button.addEventListener('click', () => {
  const category = button.dataset.category;
  let count = 0;
  categoryButtons.forEach(item => item.classList.toggle('active', item === button));
  document.querySelectorAll('.project-item').forEach(project => {
    const visible = category === 'all' || project.dataset.projectCategory === category;
    project.hidden = !visible;
    if (visible) count += 1;
  });
  projectStatus.textContent = `${button.textContent.trim().replace(/\d+/g, '').trim()} · ${String(count).padStart(2, '0')} items`;
}));

const terminalForm = document.getElementById('terminal-form');
const terminalInput = document.getElementById('terminal-input');
const terminalOutput = document.getElementById('terminal-output');
const commands = {
  help: 'Available commands: about, projects, contact, github, clear',
  about: 'Khaja Waseem Uddin | Frontend Developer and AI Enthusiast',
  projects: '5 selected projects. Open Projects from the desktop to browse the library.',
  contact: 'Email: waseemu4466@gmail.com',
  github: 'github.com/khajawaseemuddin'
};
terminalForm.addEventListener('submit', event => {
  event.preventDefault();
  const command = terminalInput.value.trim().toLowerCase();
  if (!command) return;
  const line = document.createElement('p');
  line.textContent = `C:\\Waseem> ${command}`;
  terminalOutput.append(line);
  if (command === 'clear') terminalOutput.replaceChildren();
  else {
    const result = document.createElement('p');
    result.textContent = commands[command] || `Command not found: ${command}. Type help to see options.`;
    terminalOutput.append(result);
  }
  terminalInput.value = '';
  terminalOutput.scrollTop = terminalOutput.scrollHeight;
});

function updateClock() {
  const now = new Date();
  const time = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' }).format(now);
  const date = new Intl.DateTimeFormat(undefined, { year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
  document.getElementById('clock').textContent = time;
  document.getElementById('taskbar-time').textContent = time;
  document.getElementById('taskbar-date').textContent = date;
}
updateClock();
window.setInterval(updateClock, 30000);

// Keep a useful profile window open when the desktop first appears.
openWindow('profile');
