/* ==========================================================================
   My Body — Main Application Controller
   5 Screens: Головна, Календар, Вправи, Прогрес, Профіль
   + Full-screen Active Workout Mode with timestamp-based rest timer
   ========================================================================== */

(function () {
  const Store = window.MyBodyStore;
  const Program = window.MyBodyProgram;
  const Exercises = window.MyBodyExercises;
  const UI = window.MyBodyUI;
  const { renderIllustration } = window.MyBodyIllustrations;
  const { MUSCLE_NAMES_UK } = window.MyBodyAnatomy;

  let currentTab = 'home';
  let libCategory = 'all';
  let libSearch = '';
  let progressSelectedEx = 'hip_thrust';

  let workoutTickInterval = null;

  /* ==================== THEME & INIT ==================== */
  function applyTheme() {
    const theme = Store.getState().settings.theme || 'light';
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#1B1719' : '#FAF8F6');
  }

  function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.remove('active'));
    document.getElementById(`screen-${tab}`)?.classList.add('active');
    document.querySelector(`.nav-btn[data-tab="${tab}"]`)?.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'instant' });
    renderTab(tab);
  }

  function renderTab(tab) {
    if (tab === 'home') renderHome();
    if (tab === 'calendar') renderCalendar();
    if (tab === 'exercises') renderExercises();
    if (tab === 'progress') renderProgress();
    if (tab === 'profile') renderProfile();
  }

  /* ==================== 1. HOME SCREEN ==================== */
  function renderHome() {
    const el = document.getElementById('screen-home');
    const state = Store.getState();
    const doneCount = Object.keys(state.completedWorkouts || {}).length;
    const totalCount = Program.WORKOUTS.length; // 24
    const nextWorkout = Program.getNextWorkout ? Program.getNextWorkout(Program.WORKOUTS) : Store.getNextWorkout(Program.WORKOUTS);
    const todayISO = Store.toISODate(new Date());
    const nextDate = Store.getScheduledDateForWorkout(nextWorkout);
    const weekNum = nextWorkout.week;
    const weekWorkouts = Program.WORKOUTS.filter((w) => w.week === weekNum);

    // Build 7-day strip for the current active week
    const startOfWeek = Store.addDays(Store.getScheduledDateForWorkout(weekWorkouts[0]), -((new Date(Store.getScheduledDateForWorkout(weekWorkouts[0]) + 'T00:00:00').getDay() + 6) % 7));
    const dayLetters = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
    const weekStripHtml = dayLetters.map((lbl, i) => {
      const iso = Store.addDays(startOfWeek, i);
      const dayNum = Number(iso.split('-')[2]);
      const match = Program.WORKOUTS.find((w) => Store.getScheduledDateForWorkout(w) === iso);
      let cls = '';
      if (match) {
        if (state.completedWorkouts[match.id]) cls = 'completed';
        else if (Store.isWorkoutRescheduled(match.id)) cls = 'rescheduled';
        else cls = 'planned';
      }
      if (iso === todayISO) cls += ' today';
      return `
        <button class="day-dot ${cls}" ${match ? `data-preview-workout="${match.id}"` : ''}>
          <span>${lbl}</span>
          <span class="dot-num">${dayNum}</span>
          <span class="dot-ind"></span>
        </button>
      `;
    }).join('');

    const resumeHtml = state.activeSession ? `
      <div class="resume-banner">
        <div>
          <div class="title">Незавершене тренування</div>
          <div class="sub">${Program.getWorkoutById(state.activeSession.workoutId).shortTitle} · Вправа ${(state.activeSession.currentExIndex || 0) + 1} із ${state.activeSession.exercises.length}</div>
        </div>
        <button class="btn btn-soft btn-sm" id="resumeWorkoutBtn">Продовжити</button>
      </div>
    ` : '';

    el.innerHTML = `
      <div class="top-header">
        <div>
          <p class="eyebrow">${UI.formatDateUK(todayISO)} · Тиждень ${weekNum} із 8</p>
          <h1 class="page-title">Привіт, ${state.profile.name || 'Діана'}</h1>
          <p class="page-subtitle">${(state.profile.goalNote || 'Фокус на сідниці, поставу та баланс тіла').split('.')[0]}</p>
        </div>
        <span class="brand-pill">MY BODY</span>
      </div>

      ${resumeHtml}

      <div class="card-hero">
        <div class="hero-stats-row">
          ${UI.renderProgressRing(doneCount, totalCount)}
          <div style="flex:1;min-width:0;">
            <span class="badge badge-rose mb-8" style="margin-bottom:6px;">${nextWorkout.phaseName.split(':')[0]} · ${nextWorkout.mode === 'upper_strength' ? 'Верх і сила' : nextWorkout.mode === 'balanced_fullbody' ? 'Баланс' : 'Акцент сідниці'}</span>
            <div class="fw-700" style="font-size:17px;line-height:1.25;">${nextWorkout.title}</div>
            <div class="text-xs muted mt-8" style="margin-top:5px;">
              Тренування ${nextWorkout.number} із 24 · ${UI.formatDateUK(nextDate)} · ${nextWorkout.duration}
            </div>
          </div>
        </div>
        <div class="row mt-16" style="gap:8px;">
          <button class="btn btn-primary" style="flex:1;" id="startNextWorkoutBtn">
            ${doneCount === totalCount ? 'Повторити тренування' : 'Почати тренування'}
          </button>
          <button class="btn btn-outline btn-sm" style="min-height:48px;" data-preview-workout="${nextWorkout.id}">
            Огляд
          </button>
        </div>
      </div>

      <div class="section-header">
        <h2 class="section-title">Твій тиждень ${weekNum}</h2>
        <button class="section-link" id="goCalendarLink">Усі 8 тижнів →</button>
      </div>
      <div class="week-strip">${weekStripHtml}</div>

      <div class="section-header">
        <h2 class="section-title">Тренування тижня</h2>
      </div>
      <div class="ex-list">
        ${weekWorkouts.map((w) => {
          const isDone = Boolean(state.completedWorkouts[w.id]);
          const dISO = Store.getScheduledDateForWorkout(w);
          const statusBadge = isDone
            ? `<span class="badge badge-success">Виконано</span>`
            : Store.isWorkoutRescheduled(w.id)
              ? `<span class="badge badge-warning">Перенесено</span>`
              : `<span class="badge badge-beige">${UI.formatShortDate(dISO)}</span>`;
          return `
            <button class="ex-item" data-preview-workout="${w.id}">
              <div class="ex-thumb" style="background:var(--blush);color:var(--burgundy);font-weight:800;font-size:18px;">
                ${w.dayCode}
              </div>
              <div class="ex-info">
                <div class="ex-name">${w.title}</div>
                <div class="ex-en">${w.exercises.length} вправ · ${w.duration} · ${w.rir.split('(')[0].trim()}</div>
              </div>
              ${statusBadge}
            </button>
          `;
        }).join('')}
      </div>

      <div class="section-header">
        <h2 class="section-title">Розумні підказки</h2>
      </div>
      <div class="grid-2">
        <button class="card" style="text-align:left;padding:14px;" id="openRirGuideBtn">
          <div class="badge badge-rose mb-8">RIR</div>
          <div class="fw-700 text-sm">Що таке запас повторень?</div>
          <div class="text-xs muted" style="margin-top:3px;">Чому не треба до відмови</div>
        </button>
        <button class="card" style="text-align:left;padding:14px;" id="openDiaryBtn">
          <div class="badge badge-beige mb-8">Аналіз</div>
          <div class="fw-700 text-sm">Мій щоденник</div>
          <div class="text-xs muted" style="margin-top:3px;">Що залишено й чому</div>
        </button>
      </div>
    `;

    el.querySelector('#startNextWorkoutBtn')?.addEventListener('click', () => startWorkout(nextWorkout.id));
    el.querySelector('#resumeWorkoutBtn')?.addEventListener('click', () => openActiveWorkoutOverlay());
    el.querySelector('#goCalendarLink')?.addEventListener('click', () => switchTab('calendar'));
    el.querySelector('#openRirGuideBtn')?.addEventListener('click', () => UI.openRirModal());
    el.querySelector('#openDiaryBtn')?.addEventListener('click', () => UI.openDiaryAnalysisModal());
    el.querySelectorAll('[data-preview-workout]').forEach((btn) => {
      btn.addEventListener('click', () => openWorkoutPreview(btn.getAttribute('data-preview-workout')));
    });
  }

  /* ==================== WORKOUT PREVIEW SHEET ==================== */
  function openWorkoutPreview(workoutId) {
    const w = Program.getWorkoutById(workoutId);
    const state = Store.getState();
    const isDone = Boolean(state.completedWorkouts[w.id]);
    const dateISO = Store.getScheduledDateForWorkout(w);
    const isResched = Store.isWorkoutRescheduled(w.id);

    const html = `
      <div class="row-between wrap mb-12">
        <span class="badge badge-rose">Тиждень ${w.week} · №${w.number}/24</span>
        ${isDone ? `<span class="badge badge-success">Виконано</span>` : isResched ? `<span class="badge badge-warning">Перенесено</span>` : `<span class="badge badge-beige">${UI.formatDateUK(dateISO)}</span>`}
      </div>
      <div class="card-soft mb-12" style="padding:12px 14px;">
        <div class="text-sm"><strong>Мета:</strong> ${w.goal}</div>
        <div class="text-xs muted mt-8"><strong>Тривалість:</strong> ${w.duration} · <strong>Навантаження:</strong> ${w.rir}</div>
        <div class="text-xs muted mt-8">${w.progressionTip}</div>
      </div>

      <div class="card mb-12" style="padding:12px 14px;">
        <div class="fw-700 text-sm mb-8">Перенести дату тренування</div>
        <div class="row" style="gap:8px;">
          <input type="date" id="rescheduleDateInput" class="input" value="${dateISO}" style="flex:1;min-height:40px;">
          <button class="btn btn-soft btn-sm" id="saveRescheduleBtn">Перенести</button>
        </div>
        ${isResched ? `<button class="btn btn-ghost btn-sm mt-8" id="resetRescheduleBtn">Повернути стандартну дату</button>` : ''}
      </div>

      <div class="fw-700 text-sm mb-8">Розминка (5–10 хв)</div>
      <div class="card-soft mb-12" style="padding:12px 14px;">
        <ul class="cue-quick-list text-sm" style="margin:0;">
          ${w.warmup.map((item) => `<li>${item}</li>`).join('')}
        </ul>
      </div>

      <div class="fw-700 text-sm mb-8">Основні вправи (${w.exercises.length})</div>
      <div class="ex-list mb-12">
        ${w.exercises.map((item, i) => {
          const ex = Exercises.getById(item.id);
          if (!ex) return '';
          return `
            <button class="ex-item" data-preview-ex="${ex.id}">
              <div class="ex-thumb">${renderIllustration(ex.illustration, 'end')}</div>
              <div class="ex-info">
                <div class="ex-name">${i + 1}. ${ex.uk}</div>
                <div class="ex-en">${item.sets} × ${item.reps} · Відпочинок ${item.rest} с</div>
                <div class="text-xs muted">${item.weightHint}</div>
              </div>
            </button>
          `;
        }).join('')}
      </div>

      <div class="fw-700 text-sm mb-8">Завершення та відновлення</div>
      <div class="card-soft mb-12" style="padding:12px 14px;">
        <ul class="cue-quick-list text-sm" style="margin:0;">
          ${w.cooldown.map((c) => `<li>${c}</li>`).join('')}
        </ul>
        <div class="text-xs muted mt-8">${w.recovery}</div>
      </div>

      <button class="btn btn-primary btn-full" id="previewStartBtn">
        ${isDone ? 'Пройти ще раз' : 'Почати це тренування'}
      </button>
    `;

    UI.openModal(w.title, html, (body) => {
      body.querySelectorAll('[data-preview-ex]').forEach((btn) => {
        btn.addEventListener('click', () => UI.openExerciseCard(btn.getAttribute('data-preview-ex')));
      });
      body.querySelector('#saveRescheduleBtn')?.addEventListener('click', () => {
        const val = body.querySelector('#rescheduleDateInput').value;
        if (!val) return;
        Store.rescheduleWorkout(w.id, val);
        UI.toast(`Перенесено на ${UI.formatDateUK(val)} без втрати даних`);
        UI.closeModal();
        renderTab(currentTab);
      });
      body.querySelector('#resetRescheduleBtn')?.addEventListener('click', () => {
        Store.clearReschedule(w.id);
        UI.toast('Повернуто стандартну дату');
        UI.closeModal();
        renderTab(currentTab);
      });
      body.querySelector('#previewStartBtn')?.addEventListener('click', () => {
        UI.closeModal();
        startWorkout(w.id);
      });
    });
  }

  /* ==================== 2. CALENDAR SCREEN ==================== */
  function renderCalendar() {
    const el = document.getElementById('screen-calendar');
    const state = Store.getState();
    const todayISO = Store.toISODate(new Date());
    const startISO = state.settings.startDate;
    const startDt = new Date(startISO + 'T00:00:00');
    const startMonISO = Store.addDays(startISO, -((startDt.getDay() + 6) % 7));

    const dayHeaders = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];
    let weeksHtml = '';

    for (let week = 1; week <= 8; week++) {
      const phase = Program.getPhase(week);
      const weekStart = Store.addDays(startMonISO, (week - 1) * 7);
      const weekEnd = Store.addDays(weekStart, 6);
      const doneInWeek = Program.WORKOUTS.filter((w) => w.week === week && state.completedWorkouts[w.id]).length;

      let cells = '';
      for (let d = 0; d < 7; d++) {
        const iso = Store.addDays(weekStart, d);
        const dayNum = Number(iso.split('-')[2]);
        const match = Program.WORKOUTS.find((w) => Store.getScheduledDateForWorkout(w) === iso);
        let cls = '';
        let tagText = 'відп.';
        if (match) {
          tagText = match.dayCode;
          if (state.completedWorkouts[match.id]) cls = 'completed';
          else if (Store.isWorkoutRescheduled(match.id)) cls = 'rescheduled';
          else cls = 'workout';
        }
        if (iso === todayISO) cls += ' today';
        cells += `
          <button class="cal-day ${cls}" ${match ? `data-cal-workout="${match.id}"` : `data-cal-rest="${iso}"`}>
            <span style="font-size:9.5px;opacity:0.7;">${dayHeaders[d]}</span>
            <span class="num">${dayNum}</span>
            <span style="font-size:9.5px;font-weight:700;">${tagText}</span>
            <span class="tag"></span>
          </button>
        `;
      }

      weeksHtml += `
        <div class="week-block">
          <div class="week-block-header">
            <div>
              <div class="week-block-title">Тиждень ${week} <span class="faint text-xs">(${UI.formatShortDate(weekStart)}–${UI.formatShortDate(weekEnd)})</span></div>
              <div class="week-block-phase">${phase.rir.split('(')[0].trim()}</div>
            </div>
            <span class="badge ${doneInWeek === 3 ? 'badge-success' : 'badge-beige'}">${doneInWeek}/3</span>
          </div>
          <div class="cal-grid">${cells}</div>
        </div>
      `;
    }

    el.innerHTML = `
      <div class="top-header">
        <div>
          <p class="eyebrow">План на 8 тижнів</p>
          <h1 class="page-title">Календар</h1>
          <p class="page-subtitle">Натисни на будь-який день, щоб відкрити або перенести тренування</p>
        </div>
      </div>

      <div class="card mb-12" style="padding:14px;">
        <label class="text-xs fw-700 muted" for="programStartDate" style="display:block;margin-bottom:6px;">Дата початку програми</label>
        <div class="row" style="gap:8px;">
          <input type="date" id="programStartDate" class="input" value="${startISO}" style="flex:1;min-height:42px;">
          <button class="btn btn-soft btn-sm" id="saveStartDateBtn">Оновити</button>
        </div>
      </div>

      <div class="calendar-legend">
        <span class="legend-item"><span class="legend-dot" style="background:var(--burgundy)"></span>Заплановано</span>
        <span class="legend-item"><span class="legend-dot" style="background:var(--success)"></span>Завершено</span>
        <span class="legend-item"><span class="legend-dot" style="background:var(--warning)"></span>Перенесено</span>
        <span class="legend-item"><span class="legend-dot" style="background:var(--border-strong)"></span>Відпочинок</span>
      </div>

      ${weeksHtml}
    `;

    el.querySelector('#saveStartDateBtn')?.addEventListener('click', () => {
      const val = el.querySelector('#programStartDate').value;
      if (!val) return;
      state.settings.startDate = val;
      Store.saveState();
      UI.toast('Дату початку оновлено');
      renderCalendar();
    });

    el.querySelectorAll('[data-cal-workout]').forEach((btn) => {
      btn.addEventListener('click', () => openWorkoutPreview(btn.getAttribute('data-cal-workout')));
    });

    el.querySelectorAll('[data-cal-rest]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const iso = btn.getAttribute('data-cal-rest');
        UI.toast(`${UI.formatDateUK(iso)} — день відновлення та легких кроків`);
      });
    });
  }

  /* ==================== 3. EXERCISES LIBRARY ==================== */
  function renderExercises() {
    const el = document.getElementById('screen-exercises');
    const state = Store.getState();

    const filtered = Exercises.EXERCISES.filter((ex) => {
      if (libCategory === 'favorites' && !state.favorites.includes(ex.id)) return false;
      if (libCategory !== 'all' && libCategory !== 'favorites' && ex.category !== libCategory) return false;
      if (libSearch.trim()) {
        const q = libSearch.trim().toLowerCase();
        return ex.uk.toLowerCase().includes(q) || ex.en.toLowerCase().includes(q);
      }
      return true;
    });

    el.innerHTML = `
      <div class="top-header">
        <div>
          <p class="eyebrow">Бібліотека техніки</p>
          <h1 class="page-title">Вправи</h1>
          <p class="page-subtitle">${Exercises.EXERCISES.length} карток з анатомією, схемами та порадами</p>
        </div>
      </div>

      <div class="search-box">
        <span class="search-icon">⌕</span>
        <input type="search" id="libSearchInput" placeholder="Пошук українською або англійською..." value="${libSearch}">
      </div>

      <div class="chips-row">
        ${Exercises.CATEGORIES.map((c) => `
          <button class="chip ${libCategory === c.id ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>
        `).join('')}
      </div>

      <div class="ex-list" id="libList">
        ${filtered.length ? filtered.map((ex) => {
          const fav = state.favorites.includes(ex.id);
          const primaryLabel = ex.primaryMuscles.map((m) => MUSCLE_NAMES_UK[m] || m)[0] || '';
          return `
            <button class="ex-item" data-open-lib-ex="${ex.id}">
              <div class="ex-thumb">${renderIllustration(ex.illustration, 'end')}</div>
              <div class="ex-info">
                <div class="ex-name">${ex.uk}</div>
                <div class="ex-en">${ex.en}</div>
                <div class="ex-meta-row">
                  <span class="badge badge-rose">${primaryLabel}</span>
                  <span class="badge badge-beige">${ex.defaultSets}×${ex.defaultReps}</span>
                  ${fav ? `<span class="badge badge-warning">♥</span>` : ''}
                </div>
              </div>
            </button>
          `;
        }).join('') : `<div class="empty-state">За твоїм запитом нічого не знайдено. Спробуй інше слово або категорію.</div>`}
      </div>
    `;

    el.querySelector('#libSearchInput')?.addEventListener('input', (e) => {
      libSearch = e.target.value;
      renderExercises();
      const inp = document.getElementById('libSearchInput');
      if (inp) { inp.focus(); inp.setSelectionRange(libSearch.length, libSearch.length); }
    });

    el.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        libCategory = btn.getAttribute('data-cat');
        renderExercises();
      });
    });

    el.querySelectorAll('[data-open-lib-ex]').forEach((btn) => {
      btn.addEventListener('click', () => UI.openExerciseCard(btn.getAttribute('data-open-lib-ex')));
    });
  }

  /* ==================== 4. PROGRESS SCREEN ==================== */
  function renderProgress() {
    const el = document.getElementById('screen-progress');
    const state = Store.getState();
    const completedList = Object.values(state.completedWorkouts || {});
    const doneCount = completedList.length;
    const totalReps = completedList.reduce((sum, w) => {
      return sum + (w.exercises || []).reduce((es, ex) => {
        return es + (ex.sets || []).filter((s) => s.done).reduce((rs, s) => rs + (Number(s.reps) || 0), 0);
      }, 0);
    }, 0);

    const prs = Store.getPersonalRecords();
    const exSeries = Store.getExerciseHistorySeries(progressSelectedEx);
    const chartPoints = exSeries.map((p) => ({ label: UI.formatShortDate(p.date), value: p.maxWeight }));
    const selectedExObj = Exercises.getById(progressSelectedEx);

    const measurements = [...(state.measurements || [])].sort((a, b) => a.date.localeCompare(b.date));
    const latestM = measurements[measurements.length - 1];
    const firstM = measurements[0];
    const delta = (key, unit) => {
      if (!latestM || !firstM || measurements.length < 2 || latestM[key] === '' || firstM[key] === '') return '';
      const diff = (Number(latestM[key]) - Number(firstM[key])).toFixed(1);
      if (Number(diff) === 0) return `<span class="faint">0 ${unit}</span>`;
      return `<span>${Number(diff) > 0 ? '+' : ''}${diff} ${unit}</span>`;
    };

    const weekBars = [1, 2, 3, 4, 5, 6, 7, 8].map((week) => {
      const done = Program.WORKOUTS.filter((w) => w.week === week && state.completedWorkouts[w.id]).length;
      return `
        <div class="week-bar-row">
          <span style="width:60px;font-weight:700;">Тиж. ${week}</span>
          <div class="week-bar-track"><div class="week-bar-fill" style="width:${(done / 3) * 100}%;"></div></div>
          <span style="width:32px;text-align:right;font-weight:700;color:var(--burgundy);">${done}/3</span>
        </div>
      `;
    }).join('');

    const trackedExOptions = Exercises.EXERCISES.filter((e) => !['warmup', 'mobility'].includes(e.category));

    el.innerHTML = `
      <div class="top-header">
        <div>
          <p class="eyebrow">Твої реальні результати</p>
          <h1 class="page-title">Прогрес</h1>
          <p class="page-subtitle">Сила, стабільність, самопочуття та пропорції — не лише вага</p>
        </div>
      </div>

      <div class="grid-3 mb-12">
        <div class="stat-tile">
          <div class="stat-tile-value">${doneCount}/24</div>
          <div class="stat-tile-label">Тренувань</div>
        </div>
        <div class="stat-tile">
          <div class="stat-tile-value">${totalReps}</div>
          <div class="stat-tile-label">Повторень</div>
        </div>
        <div class="stat-tile">
          <div class="stat-tile-value">${prs.length}</div>
          <div class="stat-tile-label">Рекордів</div>
        </div>
      </div>

      <div class="card mb-12">
        <div class="fw-700 mb-8">Прогрес за тижнями</div>
        ${weekBars}
      </div>

      <div class="card mb-12">
        <div class="fw-700 mb-8">Графік робочих ваг</div>
        <select class="input mb-12" id="progressExSelect">
          ${trackedExOptions.map((e) => `<option value="${e.id}" ${e.id === progressSelectedEx ? 'selected' : ''}>${e.uk}</option>`).join('')}
        </select>
        <div class="chart-box">${UI.renderLineChart(chartPoints, selectedExObj ? selectedExObj.weightTypeLabel : 'кг')}</div>
      </div>

      <div class="card mb-12">
        <div class="fw-700 mb-8">Особисті рекорди</div>
        ${prs.length ? prs.slice(0, 6).map((pr) => {
          const ex = Exercises.getById(pr.id);
          return `
            <div class="row-between" style="padding:8px 0;border-bottom:1px solid var(--border);">
              <div>
                <div class="fw-700 text-sm">${ex ? ex.uk : pr.id}</div>
                <div class="text-xs faint">${UI.formatDateUK(pr.date)}</div>
              </div>
              <span class="badge badge-rose">${pr.maxWeight} кг × ${pr.repsAtMax}</span>
            </div>
          `;
        }).join('') : `<div class="text-sm muted">Заверши тренування, щоб тут з’явилися твої перші рекорди.</div>`}
      </div>

      <!-- Optional Body Measurements -->
      <div class="card mb-12">
        <div class="row-between mb-8">
          <div class="fw-700">Параметри тіла (необов’язково)</div>
          <button class="btn btn-soft btn-sm" id="addMeasBtn">+ Додати</button>
        </div>
        <p class="text-xs muted" style="margin:0 0 10px;">Успішність програми оцінюється за силою, поставою, формою та самопочуттям, а не лише цифрою на вагах.</p>
        ${latestM ? `
          <div class="grid-2 text-sm">
            <div class="card-soft" style="padding:10px;">Вага: <strong>${latestM.weight || '—'} кг</strong> ${delta('weight', 'кг')}</div>
            <div class="card-soft" style="padding:10px;">Сідниці: <strong>${latestM.glutes || '—'} см</strong> ${delta('glutes', 'см')}</div>
            <div class="card-soft" style="padding:10px;">Талія: <strong>${latestM.waist || '—'} см</strong> ${delta('waist', 'см')}</div>
            <div class="card-soft" style="padding:10px;">Живіт: <strong>${latestM.abdomen || '—'} см</strong> ${delta('abdomen', 'см')}</div>
            <div class="card-soft" style="padding:10px;">Стегно: <strong>${latestM.thigh || '—'} см</strong> ${delta('thigh', 'см')}</div>
            <div class="card-soft" style="padding:10px;">Рука: <strong>${latestM.arm || '—'} см</strong> ${delta('arm', 'см')}</div>
          </div>
          <div class="text-xs faint mt-8">Останній замір: ${UI.formatDateUK(latestM.date)} (всього записів: ${measurements.length})</div>
        ` : `<div class="text-sm muted">Замірів ще немає. За бажанням можеш додати стартові параметри.</div>`}
      </div>

      <!-- Wellbeing & Comments -->
      <div class="card mb-12">
        <div class="row-between mb-8">
          <div class="fw-700">Історія самопочуття</div>
          <button class="btn btn-soft btn-sm" id="addWellbeingBtn">+ Запис</button>
        </div>
        ${(state.wellbeingLogs || []).length ? [...state.wellbeingLogs].reverse().slice(0, 8).map((log) => `
          <div class="card-soft mb-8" style="padding:10px 12px;">
            <div class="row-between">
              <span class="fw-700 text-sm">${log.feeling}</span>
              <span class="text-xs faint">${UI.formatDateUK(log.date)}</span>
            </div>
            ${log.note ? `<div class="text-xs muted mt-8" style="margin-top:4px;">${log.note}</div>` : ''}
            ${log.hadPain ? `<span class="badge badge-danger mt-8">Позначено дискомфорт/біль</span>` : ''}
          </div>
        `).join('') : `<div class="text-sm muted">Тут з’являтимуться твої нотатки про енергію, відновлення та комфорт у спині/колінах.</div>`}
      </div>
    `;

    el.querySelector('#progressExSelect')?.addEventListener('change', (e) => {
      progressSelectedEx = e.target.value;
      renderProgress();
    });

    el.querySelector('#addMeasBtn')?.addEventListener('click', openMeasurementModal);
    el.querySelector('#addWellbeingBtn')?.addEventListener('click', openWellbeingModal);
  }

  function openMeasurementModal() {
    const today = Store.toISODate(new Date());
    UI.openModal('Додати заміри тіла', `
      <div class="field"><label>Дата</label><input type="date" id="mDate" class="input" value="${today}"></div>
      <div class="grid-2">
        <div class="field"><label>Вага (кг)</label><input type="number" step="0.1" id="mWeight" class="input" placeholder="52.0"></div>
        <div class="field"><label>Сідниці (см)</label><input type="number" step="0.5" id="mGlutes" class="input" placeholder="см"></div>
        <div class="field"><label>Талія (см)</label><input type="number" step="0.5" id="mWaist" class="input" placeholder="см"></div>
        <div class="field"><label>Живіт (см)</label><input type="number" step="0.5" id="mAbdomen" class="input" placeholder="см"></div>
        <div class="field"><label>Стегно (см)</label><input type="number" step="0.5" id="mThigh" class="input" placeholder="см"></div>
        <div class="field"><label>Рука (см)</label><input type="number" step="0.5" id="mArm" class="input" placeholder="см"></div>
      </div>
      <button class="btn btn-primary btn-full mt-8" id="saveMeasBtn">Зберегти заміри</button>
    `, (body) => {
      body.querySelector('#saveMeasBtn')?.addEventListener('click', () => {
        const state = Store.getState();
        state.measurements.push({
          id: Date.now().toString(),
          date: body.querySelector('#mDate').value || today,
          weight: body.querySelector('#mWeight').value,
          glutes: body.querySelector('#mGlutes').value,
          waist: body.querySelector('#mWaist').value,
          abdomen: body.querySelector('#mAbdomen').value,
          thigh: body.querySelector('#mThigh').value,
          arm: body.querySelector('#mArm').value
        });
        Store.saveState();
        UI.closeModal();
        UI.toast('Заміри збережено');
        renderProgress();
      });
    });
  }

  function openWellbeingModal() {
    UI.openModal('Нотатка про самопочуття', `
      <div class="field">
        <label>Як ти почуваєшся сьогодні?</label>
        <select id="wbFeeling" class="input">
          <option>Чудово, багато енергії</option>
          <option>Добре, спокійний настрій</option>
          <option>Трохи втомлена</option>
          <option>Потрібно більше відновлення</option>
        </select>
      </div>
      <div class="field">
        <label>Коментар (сон, цикл, комфорт у спині/колінах)</label>
        <textarea id="wbNote" class="input" placeholder="Наприклад: сьогодні коліна почувалися дуже комфортно..."></textarea>
      </div>
      <label class="row mb-12 text-sm">
        <input type="checkbox" id="wbPain" style="width:18px;height:18px;">
        <span>Був біль або дискомфорт у суглобах/спині</span>
      </label>
      <button class="btn btn-primary btn-full" id="saveWbBtn">Зберегти запис</button>
    `, (body) => {
      body.querySelector('#saveWbBtn')?.addEventListener('click', () => {
        const state = Store.getState();
        state.wellbeingLogs.push({
          id: Date.now().toString(),
          date: Store.toISODate(new Date()),
          feeling: body.querySelector('#wbFeeling').value,
          note: body.querySelector('#wbNote').value.trim(),
          hadPain: body.querySelector('#wbPain').checked
        });
        Store.saveState();
        UI.closeModal();
        UI.toast('Запис додано');
        renderProgress();
      });
    });
  }

  /* ==================== 5. PROFILE SCREEN ==================== */
  function renderProfile() {
    const el = document.getElementById('screen-profile');
    const state = Store.getState();
    const p = state.profile;
    const s = state.settings;
    const dayMap = [
      { d: 1, lbl: 'Пн' }, { d: 2, lbl: 'Вт' }, { d: 3, lbl: 'Ср' },
      { d: 4, lbl: 'Чт' }, { d: 5, lbl: 'Пт' }, { d: 6, lbl: 'Сб' }, { d: 0, lbl: 'Нд' }
    ];

    el.innerHTML = `
      <div class="top-header">
        <div>
          <p class="eyebrow">Персоналізація</p>
          <h1 class="page-title">Профіль</h1>
          <p class="page-subtitle">Параметри, дні тренувань, тема та резервне копіювання</p>
        </div>
      </div>

      <div class="card mb-12">
        <div class="fw-700 mb-8">Особисті параметри</div>
        <div class="field"><label>Ім’я</label><input id="profName" class="input" value="${p.name}"></div>
        <div class="grid-3">
          <div class="field"><label>Вік</label><input id="profAge" type="number" class="input" value="${p.age}"></div>
          <div class="field"><label>Зріст (см)</label><input id="profHeight" type="number" class="input" value="${p.height}"></div>
          <div class="field"><label>Вага (кг)</label><input id="profWeight" type="number" step="0.1" class="input" value="${p.weight}"></div>
        </div>
        <div class="field"><label>Тренувальні цілі</label><textarea id="profGoal" class="input">${p.goalNote}</textarea></div>
        <div class="field"><label>Нотатки про самопочуття / обмеження</label><textarea id="profHealth" class="input">${p.healthNote || ''}</textarea></div>
        <div class="field"><label>Побажання до тренувань</label><textarea id="profWishes" class="input" placeholder="Твої індивідуальні побажання...">${p.wishes || ''}</textarea></div>
        <button class="btn btn-primary btn-full" id="saveProfBtn">Зберегти дані</button>
        <button class="btn btn-soft btn-full btn-sm mt-8" id="rerunOnboardingBtn">Пройти стартове опитування знову</button>
      </div>

      <div class="card mb-12">
        <div class="fw-700 mb-8">Дні тренувань (обери рівно 3)</div>
        <div class="row wrap" style="gap:7px;">
          ${dayMap.map((dm) => `
            <button class="chip ${p.trainingDays.includes(dm.d) ? 'active' : ''}" data-train-day="${dm.d}">${dm.lbl}</button>
          `).join('')}
        </div>
        <p class="text-xs muted mt-8" style="margin-bottom:0;">Рекомендуємо залишати 2–3 дні відпочинку між тренуваннями ніг.</p>
      </div>

      <div class="card mb-12">
        <div class="fw-700 mb-8">Таймер та інтерфейс</div>
        <div class="toggle-row">
          <div>
            <div class="fw-700 text-sm">Автостарт таймера відпочинку</div>
            <div class="text-xs muted">Запускається після позначення підходу</div>
          </div>
          <button class="switch ${s.autoStartRest ? 'on' : ''}" id="toggleAutoRest" aria-label="Автостарт таймера"></button>
        </div>
        <div class="toggle-row">
          <div>
            <div class="fw-700 text-sm">Темна вечірня тема</div>
            <div class="text-xs muted">Комфортна для очей у залі</div>
          </div>
          <button class="switch ${s.theme === 'dark' ? 'on' : ''}" id="toggleTheme" aria-label="Змінити тему"></button>
        </div>
        <div class="field mt-12">
          <label>Стандартний відпочинок (секунд)</label>
          <input type="number" id="defaultRestInput" class="input" value="${s.defaultRestSeconds || 90}">
        </div>
      </div>

      <div class="card mb-12">
        <div class="fw-700 mb-8">Стратегія та аналіз</div>
        <div class="row" style="gap:8px;">
          <button class="btn btn-soft btn-sm" style="flex:1;" id="profDiaryBtn">Аналіз щоденника</button>
          <button class="btn btn-outline btn-sm" style="flex:1;" id="profRirBtn">Гайд по RIR</button>
        </div>
      </div>

      <div class="card mb-12">
        <div class="fw-700 mb-8">Резервна копія даних (JSON)</div>
        <p class="text-xs muted" style="margin-top:0;">Усі дані зберігаються локально на твоєму пристрої. Нічого не передається на сторонні сервери.</p>
        <div class="row" style="gap:8px;">
          <button class="btn btn-soft btn-sm" style="flex:1;" id="exportJsonBtn">Експорт JSON</button>
          <label class="btn btn-outline btn-sm" style="flex:1;cursor:pointer;">
            Імпорт JSON
            <input type="file" accept="application/json,.json" id="importJsonInput" hidden>
          </label>
        </div>
        <button class="btn btn-danger-soft btn-full btn-sm mt-12" id="resetAllBtn">Скинути всі дані</button>
      </div>
    `;

    el.querySelector('#saveProfBtn')?.addEventListener('click', () => {
      p.name = el.querySelector('#profName').value.trim() || 'Діана';
      p.age = Number(el.querySelector('#profAge').value) || 20;
      p.height = Number(el.querySelector('#profHeight').value) || 160;
      p.weight = Number(el.querySelector('#profWeight').value) || 52;
      p.goalNote = el.querySelector('#profGoal').value.trim();
      p.healthNote = el.querySelector('#profHealth').value.trim();
      p.wishes = el.querySelector('#profWishes').value.trim();
      s.defaultRestSeconds = Math.max(15, Number(el.querySelector('#defaultRestInput').value) || 90);
      Store.saveState();
      UI.toast('Профіль оновлено');
    });

    el.querySelector('#rerunOnboardingBtn')?.addEventListener('click', () => {
      if (window.MyBodyOnboarding) window.MyBodyOnboarding.open(0);
    });

    el.querySelectorAll('[data-train-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = Number(btn.getAttribute('data-train-day'));
        const idx = p.trainingDays.indexOf(d);
        if (idx !== -1 && p.trainingDays.length > 1) {
          p.trainingDays.splice(idx, 1);
        } else if (idx === -1) {
          if (p.trainingDays.length >= 3) p.trainingDays.shift();
          p.trainingDays.push(d);
        }
        Store.saveState();
        renderProfile();
      });
    });

    el.querySelector('#toggleAutoRest')?.addEventListener('click', () => {
      s.autoStartRest = !s.autoStartRest;
      Store.saveState();
      renderProfile();
    });

    el.querySelector('#toggleTheme')?.addEventListener('click', () => {
      s.theme = s.theme === 'dark' ? 'light' : 'dark';
      Store.saveState();
      applyTheme();
      renderProfile();
    });

    el.querySelector('#profDiaryBtn')?.addEventListener('click', () => UI.openDiaryAnalysisModal());
    el.querySelector('#profRirBtn')?.addEventListener('click', () => UI.openRirModal());

    el.querySelector('#exportJsonBtn')?.addEventListener('click', () => {
      const blob = new Blob([Store.exportJSON()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `my-body-backup-${Store.toISODate(new Date())}.json`;
      a.click();
      URL.revokeObjectURL(url);
      UI.toast('Резервну копію завантажено');
    });

    el.querySelector('#importJsonInput')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          Store.importJSON(String(reader.result));
          applyTheme();
          if (Program.rebuildForProfile) Program.rebuildForProfile(Store.getState().profile);
          UI.toast('Дані успішно відновлено');
          renderProfile();
        } catch (err) {
          UI.toast('Помилка читання JSON-файлу');
        }
      };
      reader.readAsText(file);
    });

    el.querySelector('#resetAllBtn')?.addEventListener('click', () => {
      if (confirm('Точно скинути весь прогрес, нотатки та заміри? Рекомендуємо спершу зробити експорт JSON.')) {
        Store.resetAll();
        applyTheme();
        UI.toast('Дані скинуто');
        switchTab('home');
        if (window.MyBodyOnboarding) window.MyBodyOnboarding.open(0);
      }
    });
  }

  /* ==================== ACTIVE WORKOUT MODE ==================== */
  function startWorkout(workoutId) {
    const state = Store.getState();
    if (state.activeSession && state.activeSession.workoutId === workoutId) {
      openActiveWorkoutOverlay();
      return;
    }

    const w = Program.getWorkoutById(workoutId);
    const exercises = w.exercises.map((item) => {
      const last = Store.getLastExerciseLog(item.id);
      const lastSets = last ? last.exercise.sets.filter((s) => s.done) : [];
      const sets = [];
      for (let i = 0; i < item.sets; i++) {
        sets.push({
          weight: lastSets[i]?.weight ?? '',
          reps: lastSets[i]?.reps ?? '',
          done: false
        });
      }
      return {
        id: item.id,
        plannedSets: item.sets,
        plannedReps: item.reps,
        rest: item.rest || state.settings.defaultRestSeconds || 90,
        tempo: item.tempo,
        weightHint: item.weightHint,
        sets,
        difficulty: null,
        skipped: false,
        replacedFrom: null
      };
    });

    state.activeSession = {
      workoutId: w.id,
      startedAt: Date.now(),
      currentExIndex: 0,
      exercises,
      restEndsAt: null,
      restPausedRemaining: null,
      restTotal: 90
    };
    Store.saveState();
    openActiveWorkoutOverlay();
  }

  function startRestTimer(seconds) {
    const state = Store.getState();
    const s = state.activeSession;
    if (!s) return;
    s.restTotal = seconds;
    s.restEndsAt = Date.now() + seconds * 1000;
    s.restPausedRemaining = null;
    Store.saveState();
    renderRestBar();
  }

  function getRestRemaining() {
    const s = Store.getState().activeSession;
    if (!s) return 0;
    if (s.restPausedRemaining !== null && s.restPausedRemaining !== undefined) return Math.max(0, Math.ceil(s.restPausedRemaining));
    if (!s.restEndsAt) return 0;
    return Math.max(0, Math.ceil((s.restEndsAt - Date.now()) / 1000));
  }

  function openActiveWorkoutOverlay() {
    const overlay = document.getElementById('workoutOverlay');
    if (!overlay) return;
    overlay.classList.add('open');
    document.body.classList.add('no-scroll');
    renderActiveWorkout();
    clearInterval(workoutTickInterval);
    workoutTickInterval = setInterval(() => {
      const s = Store.getState().activeSession;
      if (!s) return;
      const elapsedEl = document.getElementById('woElapsed');
      if (elapsedEl) elapsedEl.textContent = UI.formatDuration((Date.now() - s.startedAt) / 1000);
      if (s.restEndsAt && s.restPausedRemaining === null) {
        const rem = getRestRemaining();
        const restEl = document.getElementById('restTimeText');
        if (restEl) restEl.textContent = UI.formatDuration(rem);
        if (rem <= 0) {
          s.restEndsAt = null;
          Store.saveState();
          UI.toast('Відпочинок завершено — можна починати підхід!');
          renderRestBar();
        }
      }
    }, 500);
  }

  function closeActiveWorkoutOverlay() {
    document.getElementById('workoutOverlay')?.classList.remove('open');
    document.body.classList.remove('no-scroll');
    clearInterval(workoutTickInterval);
    renderHome();
  }

  function renderActiveWorkout() {
    const overlay = document.getElementById('workoutOverlay');
    const state = Store.getState();
    const s = state.activeSession;
    if (!overlay || !s) return;

    const w = Program.getWorkoutById(s.workoutId);
    const idx = Math.max(0, Math.min(s.exercises.length - 1, s.currentExIndex || 0));
    s.currentExIndex = idx;
    const item = s.exercises[idx];
    const ex = Exercises.getById(item.id);
    const lastLog = Store.getLastExerciseLog(item.id);
    const primaryNames = (ex?.primaryMuscles || []).map((m) => MUSCLE_NAMES_UK[m] || m).join(', ');

    const diffs = [
      { id: 'very_easy', label: 'Дуже легко' },
      { id: 'easy', label: 'Легко' },
      { id: 'optimal', label: 'Оптимально' },
      { id: 'hard', label: 'Важко' },
      { id: 'too_hard', label: 'Занадто важко' },
      { id: 'pain', label: 'Виник біль / дискомфорт', pain: true }
    ];

    overlay.innerHTML = `
      <div class="workout-topbar">
        <button class="btn btn-ghost btn-sm" id="woMinimizeBtn">← Згорнути</button>
        <div style="text-align:center;">
          <div class="fw-700 text-sm">${w.shortTitle}</div>
          <div class="text-xs faint" id="woElapsed">${UI.formatDuration((Date.now() - s.startedAt) / 1000)}</div>
        </div>
        <button class="btn btn-soft btn-sm" id="woFinishBtn">Завершити</button>
      </div>

      <div class="workout-scroll">
        <div class="row-between mb-8">
          <span class="exercise-progress-pill">Вправа ${idx + 1} із ${s.exercises.length}</span>
          <button class="btn btn-outline btn-sm" id="woSubBtn">Замінити вправу</button>
        </div>

        <div class="ex-step-dots mb-12">
          ${s.exercises.map((e, i) => `
            <button class="ex-step-dot ${i === idx ? 'current' : e.sets.some((st) => st.done) || e.skipped ? 'done' : ''}" data-go-ex="${i}" aria-label="Вправа ${i + 1}"></button>
          `).join('')}
        </div>

        <div class="card mb-12" style="padding:14px;">
          <div class="row" style="align-items:flex-start;">
            <div class="ex-thumb" style="width:78px;height:78px;">${renderIllustration(ex.illustration, 'end')}</div>
            <div style="flex:1;min-width:0;">
              <div class="fw-700" style="font-size:16px;line-height:1.25;">${ex.uk}</div>
              <div class="text-xs faint" style="margin:3px 0;">${primaryNames}</div>
              <div class="ex-meta-row mt-8">
                <span class="badge badge-rose">${item.plannedSets} × ${item.plannedReps}</span>
                <span class="badge badge-beige">${ex.weightTypeLabel}</span>
              </div>
            </div>
          </div>
          <div class="text-xs muted mt-8">
            <strong>Орієнтир:</strong> ${item.weightHint}
            ${lastLog ? ` · <strong>Минулий раз:</strong> ${lastLog.exercise.sets.filter((st) => st.done).map((st) => `${st.weight || 0}×${st.reps || 0}`).join(', ')}` : ''}
          </div>
          <div class="row mt-12" style="gap:8px;">
            <button class="btn btn-soft btn-sm" style="flex:1;" id="woTechBtn">Детальна техніка</button>
            <button class="btn btn-outline btn-sm" id="woAddSetBtn">+ Підхід</button>
          </div>
        </div>

        <!-- Quick cues -->
        <div class="card-soft mb-12" style="padding:11px 13px;">
          <div class="text-xs fw-700" style="color:var(--burgundy);margin-bottom:4px;">ТЕХНІКА ЗА 10 СЕКУНД</div>
          <ul class="cue-quick-list text-xs" style="margin:0;">
            ${ex.quickCues.slice(0, 3).map((c) => `<li>${c}</li>`).join('')}
          </ul>
        </div>

        ${item.skipped ? `
          <div class="warning-box mb-12">Цю вправу пропущено без негативної оцінки. Ти можеш перейти до наступної або повернути її.</div>
        ` : ''}

        <!-- Set Logger -->
        <div class="mb-12">
          ${item.sets.map((st, si) => `
            <div class="set-row ${st.done ? 'done' : ''}">
              <div class="set-num">${si + 1}</div>
              <div class="set-input-wrap">
                <span>Вага (кг)</span>
                <input type="number" step="0.5" inputmode="decimal" class="set-input" data-set-w="${si}" value="${st.weight}" placeholder="0">
              </div>
              <div class="set-input-wrap">
                <span>Повтори</span>
                <input type="number" inputmode="numeric" class="set-input" data-set-r="${si}" value="${st.reps}" placeholder="${String(item.plannedReps).split('–')[0]}">
              </div>
              <button class="set-check" data-set-toggle="${si}" aria-label="Позначити підхід ${si + 1}">${st.done ? '✓' : '○'}</button>
            </div>
          `).join('')}
        </div>

        <!-- Difficulty rating -->
        <div class="card mb-12" style="padding:14px;">
          <div class="fw-700 text-sm mb-8">Як відчувалася ця вправа?</div>
          <div class="diff-grid">
            ${diffs.map((d) => `
              <button class="diff-btn ${d.pain ? 'pain' : ''} ${item.difficulty === d.id ? 'active' : ''}" data-diff="${d.id}">${d.label}</button>
            `).join('')}
          </div>
          ${item.difficulty === 'pain' ? `
            <div class="danger-box mt-8 text-xs">
              При болю зупини цю вправу та не тренуйся через біль. Можеш замінити або пропустити її. Якщо біль повторюється — звернись до фізичного терапевта або лікаря.
            </div>
          ` : ''}
        </div>

        <div class="row" style="gap:10px;">
          <button class="btn btn-outline" style="flex:1;" id="woPrevExBtn" ${idx === 0 ? 'disabled' : ''}>← Попередня</button>
          <button class="btn btn-primary" style="flex:1;" id="woNextExBtn">${idx === s.exercises.length - 1 ? 'Завершити' : 'Наступна →'}</button>
        </div>
      </div>

      <div class="rest-bar" id="woRestBar"></div>
    `;

    renderRestBar();

    overlay.querySelector('#woMinimizeBtn')?.addEventListener('click', () => {
      Store.saveState();
      closeActiveWorkoutOverlay();
    });

    overlay.querySelector('#woFinishBtn')?.addEventListener('click', finishWorkout);

    overlay.querySelectorAll('[data-go-ex]').forEach((btn) => {
      btn.addEventListener('click', () => {
        s.currentExIndex = Number(btn.getAttribute('data-go-ex'));
        Store.saveState();
        renderActiveWorkout();
      });
    });

    overlay.querySelector('#woPrevExBtn')?.addEventListener('click', () => {
      if (s.currentExIndex > 0) { s.currentExIndex -= 1; Store.saveState(); renderActiveWorkout(); }
    });

    overlay.querySelector('#woNextExBtn')?.addEventListener('click', () => {
      if (s.currentExIndex < s.exercises.length - 1) {
        s.currentExIndex += 1;
        Store.saveState();
        renderActiveWorkout();
      } else {
        finishWorkout();
      }
    });

    overlay.querySelector('#woTechBtn')?.addEventListener('click', () => {
      UI.openExerciseCard(item.id, {
        onSubstitute: () => openWorkoutSub(idx)
      });
    });

    overlay.querySelector('#woSubBtn')?.addEventListener('click', () => openWorkoutSub(idx));

    overlay.querySelector('#woAddSetBtn')?.addEventListener('click', () => {
      const prev = item.sets[item.sets.length - 1] || { weight: '', reps: '' };
      item.sets.push({ weight: prev.weight, reps: prev.reps, done: false });
      Store.saveState();
      renderActiveWorkout();
    });

    overlay.querySelectorAll('[data-set-w]').forEach((inp) => {
      inp.addEventListener('input', () => {
        item.sets[Number(inp.getAttribute('data-set-w'))].weight = inp.value;
        Store.saveState();
      });
    });

    overlay.querySelectorAll('[data-set-r]').forEach((inp) => {
      inp.addEventListener('input', () => {
        item.sets[Number(inp.getAttribute('data-set-r'))].reps = inp.value;
        Store.saveState();
      });
    });

    overlay.querySelectorAll('[data-set-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const si = Number(btn.getAttribute('data-set-toggle'));
        item.sets[si].done = !item.sets[si].done;
        if (item.sets[si].done && state.settings.autoStartRest) {
          startRestTimer(item.rest || state.settings.defaultRestSeconds || 90);
        }
        Store.saveState();
        renderActiveWorkout();
      });
    });

    overlay.querySelectorAll('[data-diff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        item.difficulty = btn.getAttribute('data-diff');
        Store.saveState();
        renderActiveWorkout();
      });
    });
  }

  function openWorkoutSub(exIndex) {
    const s = Store.getState().activeSession;
    const item = s.exercises[exIndex];
    UI.openSubstituteModal(
      item.id,
      (newId) => {
        const newEx = Exercises.getById(newId);
        item.replacedFrom = item.id;
        item.id = newId;
        item.skipped = false;
        item.weightHint = newEx.weightTypeLabel;
        Store.saveState();
        UI.toast(`Замінено на: ${newEx.uk}`);
        renderActiveWorkout();
      },
      () => {
        item.skipped = true;
        Store.saveState();
        UI.toast('Вправу пропущено без штрафу');
        renderActiveWorkout();
      }
    );
  }

  function renderRestBar() {
    const bar = document.getElementById('woRestBar');
    const s = Store.getState().activeSession;
    if (!bar || !s) return;
    const rem = getRestRemaining();
    const isPaused = s.restPausedRemaining !== null && s.restPausedRemaining !== undefined;

    if (rem <= 0 && !isPaused) {
      const curItem = s.exercises[s.currentExIndex || 0];
      bar.innerHTML = `
        <div class="row-between">
          <div class="text-xs muted">Відпочинок не активний</div>
          <button class="btn btn-soft btn-sm" id="manualRestBtn">Таймер ${curItem?.rest || 90} с</button>
        </div>
      `;
      bar.querySelector('#manualRestBtn')?.addEventListener('click', () => startRestTimer(curItem?.rest || 90));
      return;
    }

    bar.innerHTML = `
      <div class="rest-timer-active">
        <div class="row-between">
          <div>
            <div class="text-xs" style="opacity:0.85;font-weight:600;">${isPaused ? 'ПАУЗА ВІДПОЧИНКУ' : 'ТАЙМЕР ВІДПОЧИНКУ'}</div>
            <div class="rest-time-big" id="restTimeText">${UI.formatDuration(rem)}</div>
          </div>
          <div class="row" style="gap:6px;">
            <button class="btn btn-sm" style="background:rgba(255,255,255,0.2);color:#fff;" id="restMinusBtn">−15с</button>
            <button class="btn btn-sm" style="background:rgba(255,255,255,0.2);color:#fff;" id="restPlusBtn">+15с</button>
            <button class="btn btn-sm" style="background:rgba(255,255,255,0.2);color:#fff;" id="restPauseBtn">${isPaused ? '▶' : '❚❚'}</button>
            <button class="btn btn-sm" style="background:#fff;color:#733D51;" id="restSkipBtn">✕</button>
          </div>
        </div>
      </div>
    `;

    bar.querySelector('#restMinusBtn')?.addEventListener('click', () => {
      if (isPaused) s.restPausedRemaining = Math.max(0, s.restPausedRemaining - 15);
      else s.restEndsAt = Math.max(Date.now(), (s.restEndsAt || Date.now()) - 15000);
      Store.saveState();
      renderRestBar();
    });
    bar.querySelector('#restPlusBtn')?.addEventListener('click', () => {
      if (isPaused) s.restPausedRemaining += 15;
      else s.restEndsAt = Math.max(Date.now(), s.restEndsAt || Date.now()) + 15000;
      Store.saveState();
      renderRestBar();
    });
    bar.querySelector('#restPauseBtn')?.addEventListener('click', () => {
      if (isPaused) {
        s.restEndsAt = Date.now() + s.restPausedRemaining * 1000;
        s.restPausedRemaining = null;
      } else {
        s.restPausedRemaining = rem;
        s.restEndsAt = null;
      }
      Store.saveState();
      renderRestBar();
    });
    bar.querySelector('#restSkipBtn')?.addEventListener('click', () => {
      s.restEndsAt = null;
      s.restPausedRemaining = null;
      Store.saveState();
      renderRestBar();
    });
  }

  function finishWorkout() {
    const state = Store.getState();
    const s = state.activeSession;
    if (!s) return;
    const w = Program.getWorkoutById(s.workoutId);
    const doneSetsTotal = s.exercises.reduce((sum, e) => sum + e.sets.filter((st) => st.done).length, 0);
    const totalReps = s.exercises.reduce((sum, e) => sum + e.sets.filter((st) => st.done).reduce((rs, st) => rs + (Number(st.reps) || 0), 0), 0);
    const hadPain = s.exercises.some((e) => e.difficulty === 'pain');
    const durationSec = Math.round((Date.now() - s.startedAt) / 1000);

    // Find previous workout of same dayCode for comparison
    const prevSimilar = Object.values(state.completedWorkouts || {})
      .filter((cw) => cw.dayCode === w.dayCode && cw.workoutId !== w.id)
      .sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0))[0];

    const record = {
      workoutId: w.id,
      dayCode: w.dayCode,
      completedAt: Date.now(),
      dateISO: Store.toISODate(new Date()),
      durationSec,
      doneSetsTotal,
      totalReps,
      hadPain,
      exercises: s.exercises
    };

    state.completedWorkouts[w.id] = record;
    state.activeSession = null;
    Store.saveState();
    closeActiveWorkoutOverlay();

    const compareHtml = prevSimilar ? `
      <div class="card-soft mb-12" style="padding:12px 14px;">
        <div class="fw-700 text-xs" style="color:var(--burgundy);">ПОРІВНЯННЯ З МИНУЛИМ «${w.shortTitle}»</div>
        <div class="text-sm mt-8">Підходи: <strong>${prevSimilar.doneSetsTotal} → ${doneSetsTotal}</strong></div>
        <div class="text-sm">Повторення: <strong>${prevSimilar.totalReps} → ${totalReps}</strong></div>
      </div>
    ` : '';

    UI.openModal('Тренування завершено!', `
      <div class="card-hero mb-12" style="text-align:center;">
        <div class="badge badge-success mb-8">Чудова робота!</div>
        <div class="fw-700" style="font-size:20px;">${w.title}</div>
        <div class="grid-3 mt-16">
          <div><div class="stat-tile-value">${UI.formatDuration(durationSec)}</div><div class="stat-tile-label">Час</div></div>
          <div><div class="stat-tile-value">${doneSetsTotal}</div><div class="stat-tile-label">Підходів</div></div>
          <div><div class="stat-tile-value">${totalReps}</div><div class="stat-tile-label">Повторів</div></div>
        </div>
      </div>
      ${compareHtml}
      ${hadPain ? `<div class="danger-box mb-12 text-xs">Ти позначила дискомфорт або біль під час тренування. Бережи себе — відпочинь, не тренуйся через біль і за потреби проконсультуйся зі спеціалістом.</div>` : ''}
      <div class="note-box mb-12 text-sm">${w.recovery}</div>
      <button class="btn btn-primary btn-full" id="closeSummaryBtn">Повернутися на головну</button>
    `, (body) => {
      body.querySelector('#closeSummaryBtn')?.addEventListener('click', () => {
        UI.closeModal();
        switchTab('home');
      });
    });
  }

  /* ==================== BOOTSTRAP ==================== */
  function init() {
    applyTheme();
    if (Program.rebuildForProfile) {
      Program.rebuildForProfile(Store.getState().profile);
    }
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
    });
    document.getElementById('modalCloseBtn')?.addEventListener('click', UI.closeModal);
    document.getElementById('modalBackdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'modalBackdrop') UI.closeModal();
    });

    // Visibility change recalculates timer automatically
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && Store.getState().activeSession) {
        renderRestBar();
      }
    });

    // Register service worker for offline PWA support
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }

    renderHome();

    // Open onboarding wizard automatically for new users
    if (!Store.getState().onboardingCompleted && window.MyBodyOnboarding) {
      window.MyBodyOnboarding.open(0);
    }
  }

  window.MyBodyApp = {
    switchTab,
    applyTheme,
    refreshLibrary: renderExercises
  };

  document.addEventListener('DOMContentLoaded', init);
})();
