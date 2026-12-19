import { renderAnatomySVG, renderDetailedMuscleSVG, getMuscleLabelList } from './svg-anatomy.js';
import { audio } from './speech-audio.js';
import { BreathingGuide } from './breathing.js';
import { downloadCalendarEvent, generateSummaryImage } from './export.js';

const STORAGE_KEY = 'posture_fit_state_v1';
const INTERVAL_OPTIONS = [0.8, 1.0, 1.2, 1.5, 2.0];

const state = {
  data: null,
  theme: 'light',
  day: 1,
  completedDays: [], // array of day numbers
  history: [],       // workout log entries
  dayType: 'A',      // 'A' or 'B'
  recoveryMode: false,
  intervalIdx: 3,    // default 1.5s
  voiceEnabled: true,
  demoSlide: 0,      // 0 = pose animation, 1 = detailed muscle anatomy

  // Active workout state
  playlist: [],
  exIdx: 0,
  setIdx: 1,
  side: 'left',       // 'left' | 'right' (used when bilateral: true)
  phase: 'active',    // 'active' | 'switchSide' | 'rest'
  paused: false,
  repCount: 0,
  timeLeft: 0,
  restLeft: 0,
  restTotal: 0,
  totalElapsedSec: 0,
  sessionStartAt: null,
  records: {},        // { [exerciseId]: { sets: [{ label, ok: true }], seconds: number } }
  dualFrameToggle: false,
  mediaCache: {},     // { [exerciseId]: { type, url, startUrl, endUrl } }
  timerId: null,
  elapsedId: null,
  lastSummary: null
};

const breathing = new BreathingGuide();
let toastTimer = null;

function $(id) { return document.getElementById(id); }

function showToast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

function fmtMMSS(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (saved.theme) state.theme = saved.theme;
    if (typeof saved.day === 'number') state.day = saved.day;
    if (Array.isArray(saved.completedDays)) state.completedDays = saved.completedDays;
    if (Array.isArray(saved.history)) state.history = saved.history;
    if (saved.dayType === 'A' || saved.dayType === 'B') state.dayType = saved.dayType;
    if (typeof saved.recoveryMode === 'boolean') state.recoveryMode = saved.recoveryMode;
    if (typeof saved.intervalIdx === 'number') state.intervalIdx = saved.intervalIdx;
    if (typeof saved.voiceEnabled === 'boolean') state.voiceEnabled = saved.voiceEnabled;
  } catch (_) {}
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      theme: state.theme,
      day: state.day,
      completedDays: state.completedDays,
      history: state.history.slice(-60),
      dayType: state.dayType,
      recoveryMode: state.recoveryMode,
      intervalIdx: state.intervalIdx,
      voiceEnabled: state.voiceEnabled
    }));
  } catch (_) {}
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  $('themeToggleBtn').textContent = state.theme === 'dark' ? '☀️' : '🌙';
}

function buildPlaylist() {
  if (!state.data) return [];
  return state.data.exercises
    .filter((ex) => {
      if (state.recoveryMode && ex.skipOnRecovery) return false;
      if (ex.dayType === 'all') return true;
      return ex.dayType === state.dayType;
    })
    .map((ex) => {
      if (state.recoveryMode && ex.id === 'p3_recumbent_bike') {
        return {
          ...ex,
          name: ex.recoveryName || ex.name,
          durationSec: ex.recoveryDurationSec || ex.durationSec,
          repsLabel: ex.recoveryRepsLabel || ex.repsLabel
        };
      }
      return { ...ex };
    });
}

function switchView(viewId) {
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  $(viewId).classList.add('active');
  window.scrollTo(0, 0);
}

// ==================== HOME RENDER ====================
function renderHome() {
  const list = buildPlaylist();
  const totalMin = state.recoveryMode ? 160 : 180;
  const hrsText = state.recoveryMode ? '约2.6小时 / 160分钟' : '3小时 / 180分钟';

  $('homeDayNum').textContent = state.day;
  $('homeDurationBadge').textContent = hrsText;
  $('homeDayProgress').style.width = `${Math.min(100, (state.day / 30) * 100).toFixed(1)}%`;
  $('homeStreakText').textContent = `已全勤打卡 ${state.completedDays.length} 天`;
  $('homeExerciseCount').textContent = `共 ${list.length} 个动作`;

  $('btnDayA').classList.toggle('active', state.dayType === 'A');
  $('btnDayA').setAttribute('aria-selected', String(state.dayType === 'A'));
  $('btnDayB').classList.toggle('active', state.dayType === 'B');
  $('btnDayB').setAttribute('aria-selected', String(state.dayType === 'B'));

  $('recoveryToggle').classList.toggle('on', state.recoveryMode);
  $('recoveryToggle').setAttribute('aria-checked', String(state.recoveryMode));

  $('homePlanTag').textContent = state.recoveryMode
    ? '第7天轻恢复模式'
    : state.dayType === 'A'
    ? 'A日：上背 + 臀后链'
    : 'B日：下肢对线 + 代谢';

  // Redlines
  $('redlineConditions').innerHTML = state.data.redlines.conditions
    .map((c) => `<span class="chip">${c}</span>`)
    .join('');
  $('redlineProhibited').innerHTML = state.data.redlines.prohibited
    .map((c) => `<span class="chip ban">✕ ${c}</span>`)
    .join('');

  // Phase cards: split Home (phase 0) vs Gym (phases 1-4)
  const homeContainer = $('homePhaseCards');
  const gymContainer = $('phaseCards');
  homeContainer.innerHTML = '';
  gymContainer.innerHTML = '';

  state.data.phases.forEach((p) => {
    const pItems = list.filter((x) => x.phase === p.id);
    const dur = state.recoveryMode
      ? p.id === 2 ? 30 : p.id === 3 ? 45 : p.durationMin
      : p.durationMin;

    const isHome = p.group === 'home' || p.id === 0;
    const btn = document.createElement('button');
    btn.className = `phase-card ${isHome ? 'home-card' : ''}`;
    btn.innerHTML = `
      <div class="phase-badge ${isHome ? 'home' : ''}">${isHome ? '🏠' : '0' + p.id}</div>
      <div class="phase-info">
        <div class="phase-title">${p.shortTitle}</div>
        <div class="phase-sub">${p.zone}</div>
      </div>
      <div class="phase-time">
        <strong>${dur}min</strong>
        <span>${pItems.length} 个动作</span>
      </div>
    `;
    btn.addEventListener('click', () => {
      const startIdx = list.findIndex((x) => x.phase === p.id);
      startWorkout(Math.max(0, startIdx));
    });

    if (isHome) {
      homeContainer.appendChild(btn);
    } else {
      gymContainer.appendChild(btn);
    }
  });
}

// ==================== MEDIA LOADER ====================
function resolveMedia(ex) {
  if (state.mediaCache[ex.id]) return state.mediaCache[ex.id];
  if (ex.mediaUrl) {
    const type = ex.mediaUrl.toLowerCase().endsWith('.mp4') ? 'video' : 'image';
    const info = { type, url: ex.mediaUrl };
    state.mediaCache[ex.id] = info;
    return info;
  }
  if (ex.startImg && ex.endImg) {
    const info = { type: 'dual', startUrl: ex.startImg, endUrl: ex.endImg };
    state.mediaCache[ex.id] = info;
    return info;
  }
  // No external media configured -> immediately use SVG (avoids 404 HEAD probes)
  const fallback = { type: 'svg' };
  state.mediaCache[ex.id] = fallback;
  return fallback;
}

function setDemoSlide(idx) {
  state.demoSlide = idx === 1 ? 1 : 0;
  const track = $('demoTrack');
  if (track) track.style.transform = state.demoSlide === 1 ? 'translateX(-50%)' : 'translateX(0%)';
  const t0 = $('slideTab0');
  const t1 = $('slideTab1');
  if (t0 && t1) {
    t0.classList.toggle('active', state.demoSlide === 0);
    t0.setAttribute('aria-selected', String(state.demoSlide === 0));
    t1.classList.toggle('active', state.demoSlide === 1);
    t1.setAttribute('aria-selected', String(state.demoSlide === 1));
  }
}

function renderDemoMedia(ex) {
  const container = $('wDemoMedia');
  const muscleBox = $('wDemoMuscle');
  if (muscleBox) muscleBox.innerHTML = renderDetailedMuscleSVG(ex);
  setDemoSlide(state.demoSlide);

  const info = resolveMedia(ex);
  if (info.type === 'video') {
    container.innerHTML = `<video src="${info.url}" autoplay loop muted playsinline></video>`;
  } else if (info.type === 'image') {
    container.innerHTML = `<img src="${info.url}" alt="${ex.name}" />`;
  } else if (info.type === 'dual') {
    container.innerHTML = `
      <img id="dualStart" class="dual-frame-img" src="${info.startUrl}" alt="${ex.name} 起始" style="opacity: 1;" />
      <img id="dualEnd" class="dual-frame-img" src="${info.endUrl}" alt="${ex.name} 结束" style="opacity: 0;" />
    `;
  } else {
    container.innerHTML = renderAnatomySVG(ex);
  }
}

function toggleDualFrame() {
  const s = $('dualStart');
  const e = $('dualEnd');
  if (!s || !e) return;
  state.dualFrameToggle = !state.dualFrameToggle;
  s.style.opacity = state.dualFrameToggle ? '0' : '1';
  e.style.opacity = state.dualFrameToggle ? '1' : '0';
}

// ==================== WORKOUT ENGINE ====================
function startWorkout(startIndex = 0) {
  audio.unlockAudio();
  state.playlist = buildPlaylist();
  if (!state.playlist.length) return;
  state.exIdx = startIndex;
  state.setIdx = 1;
  state.side = 'left';
  state.phase = 'active';
  state.paused = false;
  state.totalElapsedSec = 0;
  state.sessionStartAt = new Date();
  state.records = {};

  audio.voiceEnabled = state.voiceEnabled;
  audio.wakeWanted = false;

  if (state.elapsedId) clearInterval(state.elapsedId);
  state.elapsedId = setInterval(() => {
    if (!state.paused && $('viewWorkout').classList.contains('active')) {
      state.totalElapsedSec += 1;
    }
  }, 1000);

  switchView('viewWorkout');
  loadCurrentExercise(true);
}

function stopTimers() {
  if (state.timerId) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

function getCurrentExercise() {
  return state.playlist[state.exIdx];
}

function loadCurrentExercise(announce = true) {
  stopTimers();
  const ex = getCurrentExercise();
  if (!ex) return finishWorkout();

  state.phase = 'active';
  state.side = 'left';
  state.repCount = 0;
  state.timeLeft = ex.mode === 'timer' ? ex.durationSec : 0;

  // Use exercise's preferred breathing/slow interval if default is faster
  renderWorkoutUI();
  renderDemoMedia(ex);

  if (announce) {
    const sideNote = ex.bilateral ? '，先从左侧开始' : '';
    audio.speak(`${ex.name}${sideNote}`, { priority: true });
  }

  startActiveTimer();
}

function startActiveTimer() {
  stopTimers();
  const ex = getCurrentExercise();
  if (!ex || state.paused || state.phase !== 'active') return;

  if (ex.mode === 'reps') {
    const intervalSec = INTERVAL_OPTIONS[state.intervalIdx];
    const ms = Math.round(intervalSec * 1000);
    // Start at rep 1 cleanly on first tick
    state.timerId = setInterval(() => {
      if (state.paused) return;
      state.repCount += 1;
      toggleDualFrame();
      updateCounterDisplay(true);
      audio.speak(String(state.repCount), { priority: true });
      if (state.repCount >= ex.reps) {
        stopTimers();
        setTimeout(() => {
          if (!state.paused && state.phase === 'active') onSideOrSetDone();
        }, Math.min(700, ms - 100));
      }
    }, ms);
  } else {
    state.timerId = setInterval(() => {
      if (state.paused) return;
      state.timeLeft -= 1;
      if (state.timeLeft > 0 && state.timeLeft <= 3) {
        audio.countdownBeep(state.timeLeft);
      }
      updateCounterDisplay(false);
      if (state.timeLeft <= 0) {
        stopTimers();
        onSideOrSetDone();
      }
    }, 1000);
  }
}

function onSideOrSetDone() {
  const ex = getCurrentExercise();
  if (!ex) return;

  // Bilateral: Left -> 5s switch side -> Right -> finish set
  if (ex.bilateral && state.side === 'left') {
    state.phase = 'switchSide';
    state.restLeft = 5;
    state.restTotal = 5;
    audio.speak('请换另一侧', { priority: true });
    audio.softChime();
    renderWorkoutUI();
    startRestTimer();
    return;
  }

  // Record completed set
  if (!state.records[ex.id]) {
    state.records[ex.id] = { sets: [], seconds: 0, name: ex.name, restSec: ex.restSec, totalSets: ex.sets };
  }
  const label = ex.mode === 'reps' ? `${ex.reps}次` : `${ex.durationSec}s`;
  state.records[ex.id].sets.push({
    num: state.setIdx,
    label: ex.bilateral ? `${label}(双侧)` : label,
    ok: true
  });
  state.records[ex.id].seconds += (ex.mode === 'timer' ? ex.durationSec : ex.reps * 3) * (ex.bilateral ? 2 : 1);

  audio.softChime();

  const isLastSet = state.setIdx >= ex.sets;
  const isLastEx = state.exIdx >= state.playlist.length - 1;

  if (isLastSet && isLastEx) {
    finishWorkout();
    return;
  }

  // Determine rest duration
  const restSec = ex.restSec > 0 ? ex.restSec : 0;
  if (restSec === 0) {
    advanceAfterRest();
    return;
  }

  state.phase = 'rest';
  state.restLeft = restSec;
  state.restTotal = restSec;

  const nextEx = isLastSet ? state.playlist[state.exIdx + 1] : ex;
  const zoneChanged = isLastSet && nextEx && nextEx.zone !== ex.zone;
  if (zoneChanged) {
    audio.speak(`休息${restSec}秒，准备移步至${nextEx.zone}`, { priority: true });
  } else {
    audio.speak(`休息${restSec}秒`, { priority: true });
  }

  renderWorkoutUI();
  startRestTimer();
}

function startRestTimer() {
  stopTimers();
  if (state.paused) return;
  state.timerId = setInterval(() => {
    if (state.paused) return;
    state.restLeft -= 1;
    if (state.restLeft > 0 && state.restLeft <= 3) {
      audio.countdownBeep(state.restLeft);
    }
    updateRestDisplay();
    if (state.restLeft <= 0) {
      stopTimers();
      advanceAfterRest();
    }
  }, 1000);
}

function advanceAfterRest() {
  const ex = getCurrentExercise();
  if (!ex) return finishWorkout();

  if (state.phase === 'switchSide') {
    state.side = 'right';
    state.phase = 'active';
    state.repCount = 0;
    state.timeLeft = ex.mode === 'timer' ? ex.durationSec : 0;
    audio.speak('右侧开始', { priority: true });
    renderWorkoutUI();
    startActiveTimer();
    return;
  }

  if (state.setIdx < ex.sets) {
    state.setIdx += 1;
    state.side = 'left';
    state.phase = 'active';
    state.repCount = 0;
    state.timeLeft = ex.mode === 'timer' ? ex.durationSec : 0;
    audio.speak(`第${state.setIdx}组开始`, { priority: true });
    renderWorkoutUI();
    startActiveTimer();
  } else {
    state.exIdx += 1;
    state.setIdx = 1;
    loadCurrentExercise(true);
  }
}

function renderWorkoutUI() {
  const ex = getCurrentExercise();
  if (!ex) return;

  // 1. Top bar
  const phasePrefix = ex.phase === 0 ? '居家' : `第${ex.phase}段`;
  $('wZoneText').textContent = `${phasePrefix} · ${ex.zone}`;
  $('wOrderText').textContent = `动作 ${state.exIdx + 1} / ${state.playlist.length}`;

  // 2. Demo badges
  const sideBadge = $('wSideBadge');
  if (ex.bilateral) {
    sideBadge.style.display = 'inline-block';
    sideBadge.textContent = state.phase === 'switchSide' ? '准备换右侧' : state.side === 'left' ? '左侧' : '右侧';
  } else {
    sideBadge.style.display = 'none';
  }
  $('wBreathQuickBtn').style.display = ex.breathingConfig ? 'inline-block' : 'none';

  // 3. Name & Meta
  $('wName').textContent = ex.name;
  $('wMeta').textContent = `第 ${state.setIdx} / ${ex.sets} 组 · ${ex.repsLabel} · ${ex.intensity}`;
  $('wCompleteSetBtn').style.display = state.phase === 'active' ? 'inline-flex' : 'none';

  // 4. Counter vs Rest
  if (state.phase === 'active') {
    $('wActiveCounterBox').style.display = 'block';
    $('wRestCard').style.display = 'none';
    updateCounterDisplay(false);
  } else {
    $('wActiveCounterBox').style.display = 'none';
    $('wRestCard').style.display = 'block';
    $('wRestCard').classList.toggle('switch-side', state.phase === 'switchSide');
    updateRestDisplay();
  }

  // 6. Toolbar
  $('wIntervalBtn').textContent = `⏱ 报数间隔 ${INTERVAL_OPTIONS[state.intervalIdx].toFixed(1)}s`;
  $('wVoiceBtn').classList.toggle('active', state.voiceEnabled);
  $('wVoiceBtn').textContent = state.voiceEnabled ? '🔊 语音开' : '🔇 静音';

  // 7. Pause button
  const pauseBtn = $('wPauseBtn');
  pauseBtn.classList.toggle('paused', state.paused);
  pauseBtn.textContent = state.paused ? '▶ 继续' : '⏸ 暂停';
}

function updateCounterDisplay(pop) {
  const ex = getCurrentExercise();
  if (!ex) return;
  const big = $('wBigCounter');
  if (ex.mode === 'reps') {
    big.innerHTML = `${state.repCount} <span class="denom">/ ${ex.reps}</span>`;
    $('wCounterSub').textContent = state.paused
      ? '已暂停 · 点击继续恢复报数'
      : `自动报数中 · 每 ${INTERVAL_OPTIONS[state.intervalIdx].toFixed(1)}s 一次`;
    const pct = ex.reps > 0 ? (state.repCount / ex.reps) * 100 : 0;
    $('wProgressFill').style.width = `${Math.min(100, pct)}%`;
  } else {
    big.textContent = fmtMMSS(state.timeLeft);
    $('wCounterSub').textContent = state.paused ? '已暂停' : (ex.bilateral ? `当前：${state.side === 'left' ? '左侧' : '右侧'}倒计时` : '倒计时进行中');
    const pct = ex.durationSec > 0 ? ((ex.durationSec - state.timeLeft) / ex.durationSec) * 100 : 0;
    $('wProgressFill').style.width = `${Math.min(100, pct)}%`;
  }
  if (pop) {
    big.classList.remove('pop');
    void big.offsetWidth;
    big.classList.add('pop');
  }
}

function updateRestDisplay() {
  const ex = getCurrentExercise();
  if (!ex) return;
  $('wRestCountdown').textContent = `${Math.max(0, state.restLeft)}s`;
  if (state.phase === 'switchSide') {
    $('wRestLabel').textContent = '换边准备';
    $('wRestNext').textContent = `请换至右侧：${ex.name}`;
    $('wRestTip').textContent = '调整呼吸，保持体态稳定';
    $('wRestAdd15').style.display = 'none';
  } else {
    const isLastSet = state.setIdx >= ex.sets;
    const nextEx = isLastSet ? state.playlist[state.exIdx + 1] : ex;
    $('wRestLabel').textContent = '组间休息';
    $('wRestNext').textContent = isLastSet && nextEx
      ? `下一动作：${nextEx.name}`
      : `下一组：第 ${state.setIdx + 1} / ${ex.sets} 组`;
    $('wRestTip').textContent = nextEx
      ? `${nextEx.zone} · ${nextEx.equipmentTip}`
      : '即将完成今日训练！';
    $('wRestAdd15').style.display = 'inline-block';
  }
  const pct = state.restTotal > 0 ? ((state.restTotal - state.restLeft) / state.restTotal) * 100 : 0;
  $('wProgressFill').style.width = `${Math.min(100, pct)}%`;
}

// ==================== DRAWER & CUE ====================
function openDrawer() {
  const listEl = $('drawerList');
  listEl.innerHTML = '';
  let lastPhase = 0;
  state.playlist.forEach((ex, idx) => {
    if (ex.phase !== lastPhase) {
      lastPhase = ex.phase;
      const pMeta = state.data.phases.find((p) => p.id === ex.phase);
      const h = document.createElement('div');
      h.className = 'drawer-phase-title';
      h.textContent = pMeta ? pMeta.title : `第${ex.phase}段`;
      listEl.appendChild(h);
    }
    const rec = state.records[ex.id];
    const done = rec && rec.sets.length >= ex.sets;
    const item = document.createElement('button');
    item.className = `drawer-item ${idx === state.exIdx ? 'current' : ''} ${done ? 'done' : ''}`;
    item.innerHTML = `
      <span class="drawer-idx">${done ? '✓' : idx + 1}</span>
      <div class="drawer-item-info">
        <div class="drawer-item-name">${ex.name}</div>
        <div class="drawer-item-meta">${ex.zone} · ${ex.repsLabel} × ${ex.sets}组</div>
      </div>
    `;
    item.addEventListener('click', () => {
      closeDrawer();
      state.exIdx = idx;
      state.setIdx = 1;
      loadCurrentExercise(true);
    });
    listEl.appendChild(item);
  });
  $('drawerBackdrop').classList.add('open');
}

function closeDrawer() {
  $('drawerBackdrop').classList.remove('open');
}

function openCueSheet() {
  const ex = getCurrentExercise();
  if (!ex) return;
  $('cueTitle').textContent = ex.name;
  const muscleLabels = getMuscleLabelList(ex);
  $('cueMuscles').innerHTML = muscleLabels
    .map((m) => `<span class="chip ban">● ${m}</span>`)
    .join('');
  $('cueBody').textContent = `发力要点：${ex.cue}`;
  $('cueEquip').textContent = `所在区域与器材：${ex.zone}｜${ex.equipmentTip}`;
  const q = encodeURIComponent(ex.xhsQuery || ex.name);
  $('cueXhsLink').href = `https://www.xiaohongshu.com/search_result?keyword=${q}`;
  $('cueBackdrop').classList.add('open');
}

function closeCueSheet() {
  $('cueBackdrop').classList.remove('open');
}

// ==================== SUMMARY ====================
function finishWorkout() {
  stopTimers();
  if (state.elapsedId) {
    clearInterval(state.elapsedId);
    state.elapsedId = null;
  }
  audio.releaseWakeLock();
  audio.completeFanfare();
  audio.speak('训练完成，辛苦了', { priority: true });

  const now = new Date();
  const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const dayLabel = state.recoveryMode ? '恢复日' : state.dayType === 'A' ? 'A日' : 'B日';

  let totalSets = 0;
  let kcal = 0;
  const items = [];
  state.playlist.forEach((ex, idx) => {
    const rec = state.records[ex.id];
    if (rec && rec.sets.length > 0) {
      totalSets += rec.sets.length;
      kcal += (rec.seconds / 60) * (ex.kcalPerMin || 4.0);
      items.push({
        num: idx + 1,
        name: ex.name,
        restSec: ex.restSec,
        sets: rec.sets,
        setsDone: rec.sets.length,
        totalSets: ex.sets
      });
    }
  });
  kcal = Math.max(Math.round(kcal), Math.round((state.totalElapsedSec / 60) * 4.2));

  // Save completion to localStorage
  if (!state.completedDays.includes(state.day)) {
    state.completedDays.push(state.day);
  }
  const summary = {
    day: state.day,
    dayLabel,
    dateStr,
    totalElapsedSec: Math.max(state.totalElapsedSec, 1),
    durationStr: fmtMMSS(Math.max(state.totalElapsedSec, 1)),
    totalSets,
    kcal,
    items
  };
  state.lastSummary = summary;
  state.history.push(summary);
  if (state.day < 30) state.day += 1;
  state.dayType = state.day % 2 === 1 ? 'A' : 'B';
  saveState();

  $('sumDayBadge').textContent = `第 ${summary.day} 天 · ${dayLabel}`;
  $('sumTitle').textContent = totalSets > 0 ? '训练完成！太棒了' : '本次训练已结束';
  $('sumDateTime').textContent = dateStr;
  $('sumDuration').textContent = summary.durationStr;
  $('sumSets').textContent = String(totalSets);
  $('sumKcal').textContent = String(kcal);

  const listEl = $('sumList');
  if (items.length === 0) {
    listEl.innerHTML = '<div class="sum-item"><div class="sum-body"><div class="sum-name">暂无已完成组数记录</div></div></div>';
  } else {
    listEl.innerHTML = items
      .map(
        (it) => `
      <div class="sum-item">
        <div class="sum-thumb">${it.num}</div>
        <div class="sum-body">
          <div class="sum-title-row">
            <span class="sum-name">${it.name}</span>
            <span class="sum-rest-badge">间歇${it.restSec}s</span>
          </div>
          <div class="sum-sets">
            ${it.sets.map((s) => `<span class="sum-set-tag">${s.num}. ${s.label} <span class="ok">✓</span></span>`).join('')}
          </div>
        </div>
      </div>`
      )
      .join('');
  }

  switchView('viewSummary');
}

// ==================== BIND EVENTS ====================
function bindEvents() {
  $('themeToggleBtn').addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveState();
  });

  $('homeBreathBtn').addEventListener('click', () => {
    breathing.open({
      title: '90/90 垫凳助眠长呼气',
      inhaleSec: 4,
      holdSec: 2,
      exhaleSec: 8,
      note: '吸气撑开下肋两侧与后背，呼气沉肋骨、把交感神经降到睡眠模式。'
    });
  });

  $('btnDayA').addEventListener('click', () => {
    state.dayType = 'A';
    saveState();
    renderHome();
  });
  $('btnDayB').addEventListener('click', () => {
    state.dayType = 'B';
    saveState();
    renderHome();
  });
  $('recoveryToggle').addEventListener('click', () => {
    state.recoveryMode = !state.recoveryMode;
    saveState();
    renderHome();
  });

  $('redlineToggleBtn').addEventListener('click', () => {
    const card = $('redlineCard');
    const open = card.classList.toggle('open');
    $('redlineToggleBtn').setAttribute('aria-expanded', String(open));
    $('redlineToggleBtn').querySelector('span').textContent = open
      ? '⚠️ 体态红线提示卡（点击收起）'
      : '⚠️ 体态红线提示卡（点击展开）';
  });

  $('startWorkoutBtn').addEventListener('click', () => startWorkout(0));

  // Workout controls
  $('wBackHomeBtn').addEventListener('click', () => {
    if (confirm('返回首页将暂停当前跟练，确定返回吗？')) {
      stopTimers();
      audio.cancelSpeech();
      audio.releaseWakeLock();
      switchView('viewHome');
      renderHome();
    }
  });
  $('wDrawerBtn').addEventListener('click', openDrawer);
  $('drawerCloseBtn').addEventListener('click', closeDrawer);
  $('drawerBackdrop').addEventListener('click', (e) => {
    if (e.target === $('drawerBackdrop')) closeDrawer();
  });
  $('endWorkoutBtn').addEventListener('click', () => {
    if (confirm('确定结束本次训练并生成记录总结吗？')) {
      closeDrawer();
      finishWorkout();
    }
  });

  $('wCueFab').addEventListener('click', openCueSheet);
  $('cueCloseBtn').addEventListener('click', closeCueSheet);
  $('cueBackdrop').addEventListener('click', (e) => {
    if (e.target === $('cueBackdrop')) closeCueSheet();
  });

  $('wBreathQuickBtn').addEventListener('click', () => {
    const ex = getCurrentExercise();
    if (ex && ex.breathingConfig) breathing.open(ex.breathingConfig);
  });

  $('wCompleteSetBtn').addEventListener('click', () => {
    stopTimers();
    audio.unlockAudio();
    onSideOrSetDone();
  });

  $('wRestAdd15').addEventListener('click', () => {
    state.restLeft += 15;
    state.restTotal += 15;
    updateRestDisplay();
  });
  $('wRestSkip').addEventListener('click', () => {
    stopTimers();
    advanceAfterRest();
  });

  $('wIntervalBtn').addEventListener('click', () => {
    state.intervalIdx = (state.intervalIdx + 1) % INTERVAL_OPTIONS.length;
    saveState();
    $('wIntervalBtn').textContent = `⏱ 报数间隔 ${INTERVAL_OPTIONS[state.intervalIdx].toFixed(1)}s`;
    showToast(`报数间隔已切换为 ${INTERVAL_OPTIONS[state.intervalIdx].toFixed(1)}s`);
    if (state.phase === 'active' && !state.paused) startActiveTimer();
  });

  $('slideTab0').addEventListener('click', () => setDemoSlide(0));
  $('slideTab1').addEventListener('click', () => setDemoSlide(1));

  // Swipe left/right on demo card to toggle between Slide 1 (pose) and Slide 2 (detailed muscles)
  const demoCard = $('wDemoCard');
  let dragStartX = 0;
  let dragActive = false;
  demoCard.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    dragStartX = e.clientX;
    dragActive = true;
  });
  demoCard.addEventListener('pointerup', (e) => {
    if (!dragActive) return;
    dragActive = false;
    const dx = e.clientX - dragStartX;
    if (dx < -35) setDemoSlide(1);
    else if (dx > 35) setDemoSlide(0);
  });
  demoCard.addEventListener('pointercancel', () => { dragActive = false; });

  $('wVoiceBtn').addEventListener('click', () => {
    state.voiceEnabled = !state.voiceEnabled;
    audio.voiceEnabled = state.voiceEnabled;
    if (!state.voiceEnabled) audio.cancelSpeech();
    saveState();
    renderWorkoutUI();
    showToast(state.voiceEnabled ? '已开启语音播报' : '已静音');
  });

  $('wPauseBtn').addEventListener('click', () => {
    state.paused = !state.paused;
    if (state.paused) {
      stopTimers();
      audio.cancelSpeech();
    } else if (state.phase === 'active') {
      startActiveTimer();
    } else {
      startRestTimer();
    }
    renderWorkoutUI();
  });

  $('wPrevBtn').addEventListener('click', () => {
    if (state.exIdx > 0) {
      state.exIdx -= 1;
      state.setIdx = 1;
      loadCurrentExercise(true);
    } else {
      showToast('已经是第一个动作');
    }
  });

  $('wNextBtn').addEventListener('click', () => {
    if (state.exIdx < state.playlist.length - 1) {
      state.exIdx += 1;
      state.setIdx = 1;
      loadCurrentExercise(true);
    } else {
      finishWorkout();
    }
  });

  // Summary actions
  $('sumCalendarBtn').addEventListener('click', () => {
    if (!state.lastSummary) return;
    downloadCalendarEvent({
      day: state.lastSummary.day,
      dayLabel: state.lastSummary.dayLabel,
      totalMin: Math.max(1, Math.round(state.lastSummary.totalElapsedSec / 60)),
      totalSets: state.lastSummary.totalSets,
      kcal: state.lastSummary.kcal
    });
    showToast('已生成日历文件 (.ics)');
  });

  $('sumImageBtn').addEventListener('click', () => {
    if (!state.lastSummary) return;
    const dataUrl = generateSummaryImage(state.lastSummary);
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `体态跟练-第${state.lastSummary.day}天-总结.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    showToast('已生成打卡总结长图');
  });

  $('sumHomeBtn').addEventListener('click', () => {
    switchView('viewHome');
    renderHome();
  });
}

// ==================== INIT ====================
async function init() {
  loadState();
  applyTheme();
  try {
    const res = await fetch('./exercises.json');
    state.data = await res.json();
  } catch (err) {
    showToast('加载 exercises.json 失败，请通过 HTTP 服务打开');
    console.error(err);
    return;
  }
  bindEvents();
  renderHome();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

init();
