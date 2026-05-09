'use strict';

// ── Exercise Data ────────────────────────────────────────────────────────────
const EXERCISES = [
  {
    name:         'Quad Sets + Iso Pumps',
    icon:         '💪',
    sets:         3,
    reps:         15,
    holdSecs:     3,
    description:  'Tighten your quad and hold for 3 beats — then relax and do a quick pump pump (tap/go/tap/go). That\'s 1 rep. Alternate for 15 total.',
    videoId:      'D0WikGbm1xs',
    beatAuto:     true,
  },
  {
    name:         'Straight Leg Raise',
    icon:         '🦵',
    sets:         3,
    reps:         20,
    holdSecs:     2,
    description:  'Tighten your quad, lift your leg to about 45°, hold for 2 beats, then lower slowly. 20 reps.',
    videoId:      'J6JgHgVNrZ8',
    beatAuto:     true,
  },
  {
    name:         'Prone Hip Extension',
    icon:         '🏋️',
    sets:         3,
    reps:         10,
    holdSecs:     5,
    description:  'Face down on the Swiss ball (or bed/ottoman edge). Squeeze your glutes and lift both legs, hold for 5 beats, then lower with control. 10 reps.',
    videoId:      'HusiOAbetiY',
    beatAuto:     true,
  },
  {
    name:         'Sidelying Hip Abduction',
    icon:         '↕️',
    sets:         3,
    reps:         25,
    holdSecs:     null,
    description:  'Brace ON and locked. Lie on your side, lift your top leg upward with a straight body, then lower with control. 25 reps.',
    videoId:      'v2fiSinklB8',
    beatAuto:     false,
  },
  {
    name:         'Seated Knee Flexion ROM',
    icon:         '🪑',
    sets:         3,
    reps:         null,
    holdSecs:     60,
    description:  'Sit at the edge of your chair. Let gravity gently pull your knee to its maximum bend. Relax into it and hold for 60 beats.',
    videoId:      'G0EdB5vwmJY',
    beatAuto:     true,
  },
  {
    name:         'Heel Slides',
    icon:         '🛝',
    sets:         3,
    reps:         6,
    holdSecs:     10,
    description:  'Lying down. Slide your heel toward you until your knee is at maximum comfortable bend. Hold for 10 beats, then slide back. 6 reps.',
    videoId:      'XJI-HRJ-gXw',
    beatAuto:     true,
  },
  {
    name:         'Prone Quad Stretch',
    icon:         '🎗️',
    sets:         3,
    reps:         null,
    holdSecs:     60,
    description:  'Face down. Use the strap to gently pull your heel toward your glutes until you feel a comfortable quad stretch. Hold for 60 beats.',
    videoId:      'lPnKWn4wdWo',
    beatAuto:     true,
  },
  {
    name:         'Standing Hamstring Curl',
    icon:         '🔄',
    sets:         3,
    reps:         15,
    holdSecs:     null,
    description:  'Stand and hold a surface for balance. Curl your heel up toward your glutes in a smooth arc, then lower with control. 15 reps.',
    videoId:      'o3B0rqgDk8E',
    beatAuto:     false,
  },
  {
    name:         'Single Leg Calf Raise',
    icon:         '👟',
    sets:         3,
    reps:         20,
    holdSecs:     null,
    description:  'Toes on the edge of a step, single leg. Rise up on your toes, pause at the top, then lower slowly. 20 reps.',
    videoId:      'OgVFFGsVOxk',
    beatAuto:     false,
  },
];

// ── State ────────────────────────────────────────────────────────────────────
let exIdx   = 0;
let setIdx  = 0;
let beatOn  = false;
let audioCtx    = null;
let beatTimer   = null;
let toastTimer  = null;

// ── DOM refs ─────────────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const screens = {
  welcome:  $('screen-welcome'),
  exercise: $('screen-exercise'),
  complete: $('screen-complete'),
};
const elToast         = $('toast');
const elConfetti      = $('confetti-canvas');
const elProgressDots  = $('progress-dots');
const elProgressText  = $('progress-text');
const elExIcon        = $('ex-icon');
const elExName        = $('ex-name');
const elExBadges      = $('ex-badges');
const elExVideoLink   = $('ex-video-link');
const elExInstr       = $('ex-instructions');
const elSetDots       = $('set-dots');
const elSetCountText  = $('set-count-text');
const elBtnBeat       = $('btn-beat');
const elBeatIcon      = $('beat-icon');
const elBeatBadge     = $('beat-badge');
const elBtnSetDone    = $('btn-set-done');
const elBtnNextEx     = $('btn-next-ex');

// ── Screen switching ─────────────────────────────────────────────────────────
function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

// ── Session control ──────────────────────────────────────────────────────────
function startSession() {
  exIdx  = 0;
  setIdx = 0;
  showScreen('exercise');
  loadExercise();
}

function restart() {
  stopBeat();
  showScreen('welcome');
}

// ── Exercise loader ──────────────────────────────────────────────────────────
function loadExercise() {
  const ex = EXERCISES[exIdx];

  // Progress bar
  renderProgressDots();
  elProgressText.textContent = `Exercise ${exIdx + 1} of ${EXERCISES.length}`;

  // Header
  elExIcon.textContent = ex.icon;
  elExName.textContent = ex.name;

  // Badges
  const badges = [];
  if (ex.reps)     badges.push({ text: `${ex.reps} reps`,    cls: 'orange' });
  if (ex.holdSecs) badges.push({ text: `${ex.holdSecs}s hold`, cls: 'green' });
  if (!ex.reps && ex.holdSecs)
                   badges.push({ text: 'Hold only', cls: '' });
  elExBadges.innerHTML = badges
    .map(b => `<span class="badge ${b.cls}">${b.text}</span>`)
    .join('');

  // Video link
  elExVideoLink.href = `https://www.youtube.com/watch?v=${ex.videoId}`;

  // Instructions
  elExInstr.textContent = ex.description;

  // Sets
  renderSetDots();

  // Beat
  stopBeat();
  beatOn = ex.beatAuto;
  if (beatOn) startBeat();
  renderBeatUI();

  // Buttons
  elBtnSetDone.classList.remove('hidden');
  elBtnNextEx.classList.add('hidden');

  // Scroll back to top of exercise area
  screens.exercise.scrollTop = 0;
}

// ── Set done ─────────────────────────────────────────────────────────────────
function setDone() {
  const ex = EXERCISES[exIdx];
  setIdx++;
  renderSetDots();

  if (setIdx >= ex.sets) {
    // All sets for this exercise finished
    stopBeat();
    const isLast = exIdx >= EXERCISES.length - 1;

    if (isLast) {
      showToast('Done! 🔥', 'green', 900);
      setTimeout(() => {
        launchConfetti(true);
        showScreen('complete');
        // Animate trophy after brief delay
        setTimeout(() => {
          const t = $('trophy-emoji');
          t.style.animation = 'none';
          void t.offsetWidth; // reflow
          t.style.animation = '';
        }, 50);
      }, 1000);
    } else {
      showToast('Exercise Done! 🔥', 'green', 1000);
      setTimeout(() => {
        launchConfetti(false);
        elBtnSetDone.classList.add('hidden');
        elBtnNextEx.classList.remove('hidden');
      }, 500);
    }
  } else {
    showToast('Set Done! 💪', 'green', 800);
  }
}

function nextExercise() {
  exIdx++;
  setIdx = 0;
  elBtnNextEx.classList.add('hidden');
  loadExercise();
}

// ── Render helpers ───────────────────────────────────────────────────────────
function renderProgressDots() {
  elProgressDots.innerHTML = EXERCISES.map((_, i) => {
    const cls = i < exIdx ? 'done' : i === exIdx ? 'current' : '';
    return `<div class="progress-dot ${cls}"></div>`;
  }).join('');
}

function renderSetDots() {
  const ex = EXERCISES[exIdx];
  elSetDots.innerHTML = Array.from({ length: ex.sets }, (_, i) => {
    const cls = i < setIdx ? 'done' : i === setIdx ? 'current' : '';
    return `<div class="set-dot ${cls}"></div>`;
  }).join('');
  elSetCountText.textContent = setIdx < ex.sets
    ? `Set ${setIdx + 1} of ${ex.sets}`
    : `All ${ex.sets} sets done!`;
}

// ── Beat ─────────────────────────────────────────────────────────────────────
function toggleBeat() {
  // AudioContext must be created/resumed after a user gesture
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();

  beatOn = !beatOn;
  if (beatOn) startBeat(); else stopBeat();
  renderBeatUI();
}

function startBeat() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  stopBeat();
  click();
  beatTimer = setInterval(click, 1000);
}

function stopBeat() {
  clearInterval(beatTimer);
  beatTimer = null;
}

function click() {
  if (!audioCtx) return;
  const osc  = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.type = 'sine';
  osc.frequency.value = 880;
  const t = audioCtx.currentTime;
  gain.gain.setValueAtTime(0.35, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
  osc.start(t);
  osc.stop(t + 0.08);
}

function renderBeatUI() {
  elBtnBeat.classList.toggle('active', beatOn);
  elBeatIcon.classList.toggle('pulsing', beatOn);
  elBeatBadge.textContent = beatOn ? 'ON' : 'OFF';
  elBeatBadge.className   = beatOn ? 'beat-badge on' : 'beat-badge off';
}

// ── Toast ────────────────────────────────────────────────────────────────────
function showToast(msg, _colour = 'green', duration = 900) {
  clearTimeout(toastTimer);
  elToast.textContent = msg;
  elToast.classList.add('show');
  toastTimer = setTimeout(() => elToast.classList.remove('show'), duration);
}

// ── Confetti ─────────────────────────────────────────────────────────────────
function launchConfetti(big = false) {
  const canvas = elConfetti;
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx    = canvas.getContext('2d');
  const count  = big ? 180 : 70;
  const frames = big ? 140 : 90;
  const COLS   = ['#F5821F','#3DBE6E','#2196F3','#FFEB3B','#E91E63','#ffffff'];

  const pieces = Array.from({ length: count }, () => ({
    x:        Math.random() * canvas.width,
    y:        -20 - Math.random() * 80,
    w:        6  + Math.random() * 10,
    h:        3  + Math.random() * 6,
    color:    COLS[Math.floor(Math.random() * COLS.length)],
    vx:       (Math.random() - 0.5) * 7,
    vy:       2  + Math.random() * 4,
    rot:      Math.random() * 360,
    rotV:     (Math.random() - 0.5) * 12,
    opacity:  1,
  }));

  let frame = 0;
  const fadeStart = frames * 0.55;

  (function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of pieces) {
      p.x   += p.vx;
      p.y   += p.vy;
      p.vy  += 0.12;
      p.rot += p.rotV;
      if (frame > fadeStart) p.opacity -= 1.2 / (frames - fadeStart);

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot * Math.PI / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    frame++;
    if (frame < frames) requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  })();
}
