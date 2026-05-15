// ===== STATE =====
let elapsedMs = 0;
let intervalId = null;
let isRunning = false;
let lapStartTime = 0;
let laps = [];
const RING_CIRCUMFERENCE = 735;

// ===== DOM REFS =====
const mainTimeEl    = document.getElementById('mainTime');
const msTimeEl      = document.getElementById('msTime');
const statusLabel   = document.getElementById('statusLabel');
const ringProgress  = document.getElementById('ringProgress');
const btnStart      = document.getElementById('btnStart');
const btnLap        = document.getElementById('btnLap');
const btnReset      = document.getElementById('btnReset');
const lapsSection   = document.getElementById('lapsSection');
const emptyMsg      = document.getElementById('emptyMsg');
const lapsHeader    = document.getElementById('lapsHeader');
const lapsList      = document.getElementById('lapsList');

// ===== HELPERS =====
function pad(n, len = 2) {
  return String(Math.floor(n)).padStart(len, '0');
}

function formatTime(ms) {
  const minutes = Math.floor(ms / 60000);
  const seconds = Math.floor((ms % 60000) / 1000);
  const millis  = ms % 1000;
  return {
    main: `${pad(minutes)}:${pad(seconds)}`,
    ms:   `.${pad(millis, 3)}`
  };
}

// ===== RENDER DISPLAY =====
function updateDisplay() {
  const t = formatTime(elapsedMs);
  mainTimeEl.textContent = t.main;
  msTimeEl.textContent   = t.ms;

  // Update ring progress — one full rotation = 60 seconds
  const secInMin = (elapsedMs / 1000) % 60;
  const offset   = RING_CIRCUMFERENCE - (RING_CIRCUMFERENCE * (secInMin / 60));
  ringProgress.style.strokeDashoffset = offset;
}

// ===== START / PAUSE =====
btnStart.addEventListener('click', toggleStart);

function toggleStart() {
  if (!isRunning) {
    // START or RESUME
    isRunning = true;
    const startTimestamp = Date.now() - elapsedMs;

    intervalId = setInterval(() => {
      elapsedMs = Date.now() - startTimestamp;
      updateDisplay();
    }, 10);

    // Record lap start if first start
    if (lapStartTime === 0) lapStartTime = Date.now();

    btnStart.textContent = 'PAUSE';
    btnStart.classList.add('running');
    btnLap.disabled = false;
    statusLabel.textContent = 'RUNNING';
  } else {
    // PAUSE
    isRunning = false;
    clearInterval(intervalId);

    btnStart.textContent = 'RESUME';
    btnStart.classList.remove('running');
    btnLap.disabled = true;
    statusLabel.textContent = 'PAUSED';
  }
}

// ===== LAP =====
btnLap.addEventListener('click', addLap);

function addLap() {
  if (!isRunning) return;

  const now     = Date.now();
  const lapTime = now - lapStartTime;
  lapStartTime  = now;

  laps.unshift({ n: laps.length + 1, time: lapTime });
  renderLaps();
}

// ===== RENDER LAPS =====
function renderLaps() {
  if (laps.length === 0) return;

  emptyMsg.style.display   = 'none';
  lapsHeader.style.display = 'flex';

  const best  = Math.min(...laps.map(l => l.time));
  const worst = Math.max(...laps.map(l => l.time));

  lapsList.innerHTML = '';

  laps.forEach(lap => {
    const isBest  = laps.length > 1 && lap.time === best;
    const isWorst = laps.length > 1 && lap.time === worst;
    const t       = formatTime(lap.time);

    const div = document.createElement('div');
    div.className = `lap-item${isBest ? ' best' : isWorst ? ' worst' : ''}`;
    div.innerHTML = `
      <span class="lap-num">LAP ${pad(lap.n)}</span>
      <span class="lap-time">${t.main}${t.ms}</span>
      <span class="lap-badge ${isBest ? 'badge-best' : isWorst ? 'badge-worst' : ''}">
        ${isBest ? 'BEST' : isWorst ? 'SLOW' : '&nbsp;&nbsp;&nbsp;&nbsp;'}
      </span>
    `;
    lapsList.appendChild(div);
  });
}

// ===== RESET =====
btnReset.addEventListener('click', resetTimer);

function resetTimer() {
  isRunning   = false;
  elapsedMs   = 0;
  lapStartTime = 0;
  laps        = [];

  clearInterval(intervalId);

  btnStart.textContent = 'START';
  btnStart.classList.remove('running');
  btnLap.disabled = true;
  statusLabel.textContent = 'READY';

  lapsList.innerHTML         = '';
  emptyMsg.style.display     = 'block';
  lapsHeader.style.display   = 'none';
  ringProgress.style.strokeDashoffset = RING_CIRCUMFERENCE;

  updateDisplay();
}

// ===== INIT =====
updateDisplay();
