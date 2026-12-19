/* ==========================================================================
   My Body — Reusable UI Components, Modals, Exercise Card & Charts
   ========================================================================== */

(function () {
  const { renderAnatomyMap } = window.MyBodyAnatomy;
  const { renderDualIllustration, renderIllustration } = window.MyBodyIllustrations;
  const { getById } = window.MyBodyExercises;
  const { RIR_GUIDE, DIARY_ANALYSIS, NUTRITION_NOTE } = window.MyBodyProgram;
  const Store = window.MyBodyStore;

  let toastTimer = null;
  function toast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2500);
  }

  function formatDuration(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function formatDateUK(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    const months = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
    return `${d} ${months[(m - 1) || 0]}`;
  }

  function formatShortDate(iso) {
    if (!iso) return '';
    const [, m, d] = iso.split('-');
    return `${d}.${m}`;
  }

  function renderProgressRing(done, total) {
    const pct = total > 0 ? Math.min(1, done / total) : 0;
    const r = 40;
    const circ = 2 * Math.PI * r;
    const offset = circ * (1 - pct);
    return `
      <div class="ring-wrap">
        <svg viewBox="0 0 96 96">
          <circle cx="48" cy="48" r="${r}" fill="none" stroke="var(--powder)" stroke-width="8" opacity="0.45"/>
          <circle cx="48" cy="48" r="${r}" fill="none" stroke="var(--burgundy)" stroke-width="8" stroke-linecap="round"
            stroke-dasharray="${circ}" stroke-dashoffset="${offset}" style="transition: stroke-dashoffset 0.5s ease;"/>
        </svg>
        <div class="ring-label">
          <div class="ring-value">${done}/${total}</div>
          <div class="ring-sub">${Math.round(pct * 100)}%</div>
        </div>
      </div>
    `;
  }

  function renderLineChart(points, unitLabel = 'кг') {
    if (!points || points.length === 0) {
      return `<div class="empty-state text-sm">Ще немає збережених даних для графіка. Заверши перше тренування, щоб побачити свій прогрес.</div>`;
    }
    const w = 320;
    const h = 140;
    const padX = 28;
    const padY = 22;
    const vals = points.map((p) => Number(p.value) || 0);
    const minVal = Math.min(...vals);
    const maxVal = Math.max(...vals);
    const range = maxVal - minVal || 1;

    const coords = points.map((p, i) => {
      const x = points.length === 1 ? w / 2 : padX + (i / (points.length - 1)) * (w - padX * 2);
      const y = h - padY - (((Number(p.value) || 0) - minVal) / range) * (h - padY * 2);
      return { x, y, label: p.label, val: p.value };
    });

    const poly = coords.map((c) => `${c.x},${c.y}`).join(' ');
    const dots = coords.map((c) => `
      <circle cx="${c.x}" cy="${c.y}" r="4.5" fill="var(--burgundy)" stroke="var(--bg-elevated)" stroke-width="2"/>
      <text x="${c.x}" y="${c.y - 9}" text-anchor="middle" font-size="10" font-weight="700" fill="var(--graphite)">${c.val}</text>
      <text x="${c.x}" y="${h - 4}" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">${c.label}</text>
    `).join('');

    return `
      <svg viewBox="0 0 ${w} ${h}" width="100%" height="150" role="img" aria-label="Графік прогресу">
        <line x1="${padX}" y1="${h - padY}" x2="${w - padX}" y2="${h - padY}" stroke="var(--border)" stroke-width="1"/>
        <line x1="${padX}" y1="${padY}" x2="${w - padX}" y2="${padY}" stroke="var(--border)" stroke-width="1" stroke-dasharray="3 3"/>
        ${points.length > 1 ? `<polyline fill="none" stroke="var(--rose)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${poly}"/>` : ''}
        ${dots}
        <text x="${padX}" y="12" font-size="9.5" fill="var(--text-muted)">${unitLabel}</text>
      </svg>
    `;
  }

  /* Modal Manager */
  function openModal(title, htmlContent, onMount) {
    const backdrop = document.getElementById('modalBackdrop');
    const titleEl = document.getElementById('modalTitle');
    const bodyEl = document.getElementById('modalBody');
    if (!backdrop || !titleEl || !bodyEl) return;
    titleEl.textContent = title;
    bodyEl.innerHTML = htmlContent;
    bodyEl.scrollTop = 0;
    backdrop.classList.add('open');
    if (typeof onMount === 'function') onMount(bodyEl);
  }

  function closeModal() {
    const backdrop = document.getElementById('modalBackdrop');
    if (backdrop) backdrop.classList.remove('open');
    if (cardTimerInterval) {
      clearInterval(cardTimerInterval);
      cardTimerInterval = null;
    }
  }

  let cardTimerInterval = null;

  /* Full 16-Part Interactive Exercise Detail Card */
  function openExerciseCard(exerciseId, opts = {}) {
    const ex = getById(exerciseId);
    if (!ex) return;
    const state = Store.getState();
    const isFav = state.favorites.includes(ex.id);
    const savedNote = state.exerciseNotes[ex.id] || '';
    const lastLog = Store.getLastExerciseLog(ex.id);

    const prevText = lastLog
      ? `Останній запис (${formatShortDate(lastLog.workoutDate)}): ${lastLog.exercise.sets.filter((s) => s.done).map((s) => `${s.weight || 0} кг × ${s.reps || 0}`).join(', ')}`
      : 'Ще немає збережених робочих результатів у цьому застосунку.';

    const techRows = [
      ['Стопи', ex.technique.feet],
      ['Коліна', ex.technique.knees],
      ['Таз', ex.technique.pelvis],
      ['Спина та корпус', ex.technique.spine],
      ['Плечі та лопатки', ex.technique.shoulders],
      ['Руки', ex.technique.arms],
      ['Голова та шия', ex.technique.head],
      ['Дихання', ex.technique.breathing],
      ['Амплітуда і темп', ex.technique.tempoRange],
      ['Відчуття та сигнали стоп', ex.technique.feelings]
    ];

    const altCards = (ex.alternatives || [])
      .map((id) => getById(id))
      .filter(Boolean)
      .map((alt) => `
        <button class="ex-item" data-open-ex="${alt.id}" style="margin-bottom:8px;">
          <div class="ex-thumb">${renderIllustration(alt.illustration, 'end')}</div>
          <div class="ex-info">
            <div class="ex-name">${alt.uk}</div>
            <div class="ex-en">${alt.en}</div>
          </div>
          <span class="badge badge-rose">Відкрити</span>
        </button>
      `).join('');

    const html = `
      <div class="row-between mb-8">
        <div>
          <div class="eyebrow" style="margin-bottom:2px;">${ex.en}</div>
          <div class="ex-meta-row">
            <span class="badge badge-rose">${ex.defaultSets} × ${ex.defaultReps}</span>
            <span class="badge badge-beige">Темп: ${ex.tempo}</span>
            <span class="badge badge-beige">${ex.weightTypeLabel}</span>
          </div>
        </div>
        <button class="btn-icon ${isFav ? 'active' : ''}" id="favToggleBtn" aria-label="Улюблена вправа">
          ${isFav ? '♥' : '♡'}
        </button>
      </div>

      ${renderDualIllustration(ex.illustration, ex.en)}

      <div class="card-soft mb-12" style="padding:12px 14px;">
        <div class="text-xs fw-700" style="color:var(--burgundy);">МЕТА ВПРАВИ</div>
        <div class="text-sm mt-8" style="margin-top:4px;">${ex.goal}</div>
        <div class="text-xs muted mt-8"><strong>Обладнання:</strong> ${ex.equipment}</div>
      </div>

      <div class="note-box mb-12">
        <div class="fw-700 text-xs" style="text-transform:uppercase;margin-bottom:3px;">Історія та орієнтир ваги</div>
        <div>${ex.historyNote}</div>
        <div class="text-xs mt-8" style="opacity:0.9;"><strong>У застосунку:</strong> ${prevText}</div>
      </div>

      <!-- Inline Rest Timer inside Card -->
      <div class="card mb-12" style="padding:12px 14px;">
        <div class="row-between">
          <div>
            <div class="text-xs muted fw-700">Таймер відпочинку</div>
            <div class="fw-700" id="cardTimerDisplay" style="font-size:20px;font-variant-numeric:tabular-nums;">${formatDuration(ex.defaultRest || 60)}</div>
          </div>
          <div class="row" style="gap:6px;">
            <button class="btn btn-soft btn-sm" id="cardTimerStartBtn">Старт</button>
            <button class="btn btn-outline btn-sm" id="cardTimerResetBtn">Скинути</button>
          </div>
        </div>
      </div>

      ${renderAnatomyMap(ex.primaryMuscles, ex.secondaryMuscles)}

      <!-- Quick 10-second cues -->
      <div class="card mb-12">
        <div class="row-between mb-8">
          <div class="fw-700">Техніка за 10 секунд</div>
          <span class="badge badge-rose">Перед підходом</span>
        </div>
        <ul class="cue-quick-list">
          ${ex.quickCues.map((c) => `<li>${c}</li>`).join('')}
        </ul>
      </div>

      <!-- Detailed Biomechanics Accordion -->
      <div class="mb-12">
        <button class="accordion-btn" id="detailTechToggle">
          <span>Детальна техніка (усі частини тіла)</span>
          <span id="detailTechArrow">⌄</span>
        </button>
        <div class="accordion-panel open" id="detailTechPanel">
          <div class="tech-grid">
            ${techRows.map(([k, v]) => `
              <div class="tech-row">
                <div class="tech-row-title">${k}</div>
                <p>${v}</p>
              </div>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Common Mistakes -->
      <div class="card mb-12">
        <div class="fw-700 mb-8">Типові помилки та як їх виправити</div>
        ${ex.mistakes.map((m) => `
          <div class="mistake-card">
            <div class="bad">Помилка: ${m.bad}</div>
            <div class="fix">Як виправити: ${m.fix}</div>
          </div>
        `).join('')}
      </div>

      <!-- Interactive Troubleshooting -->
      <div class="card mb-12">
        <div class="fw-700 mb-8">Що я роблю не так?</div>
        <p class="text-xs muted" style="margin:0 0 10px;">Натисни на ситуацію, щоб побачити причини та підказки. Пам’ятай: відсутність печіння не означає, що м’яз не працює.</p>
        <div id="troubleList">
          ${ex.troubleshooting.map((t, i) => `
            <button class="trouble-chip" data-trouble="${i}">
              <span>${t.issue}</span>
              <span>+</span>
            </button>
            <div class="trouble-answer" id="troubleAns_${i}" style="display:none;">${t.answer}</div>
          `).join('')}
        </div>
        <div class="danger-box mt-8 text-xs">
          <strong>Важливо про біль:</strong> якщо виникає гострий або наростаючий біль у суглобах чи спині — зупини вправу. Не тренуйся через біль. Якщо дискомфорт повторюється, звернися до кваліфікованого лікаря або фізичного терапевта.
        </div>
      </div>

      ${altCards ? `
        <div class="mb-12">
          <div class="fw-700 mb-8">Альтернативні вправи</div>
          ${altCards}
        </div>
      ` : ''}

      <!-- Personal Notes -->
      <div class="card mb-12">
        <label class="fw-700 text-sm" for="exPersonalNote" style="display:block;margin-bottom:6px;">Мої особисті нотатки</label>
        <textarea id="exPersonalNote" class="input" placeholder="Наприклад: зручно на 3-й дірці лавки, вага 25 кг дає ідеальне відчуття...">${savedNote}</textarea>
        <button class="btn btn-soft btn-sm mt-8" id="saveExNoteBtn">Зберегти нотатку</button>
      </div>

      ${opts.onSubstitute ? `
        <button class="btn btn-outline btn-full" id="modalSubBtn">Замінити цю вправу в тренуванні</button>
      ` : ''}
    `;

    openModal(ex.uk, html, (body) => {
      // Favorite toggle
      const favBtn = body.querySelector('#favToggleBtn');
      favBtn?.addEventListener('click', () => {
        const added = Store.toggleFavorite(ex.id);
        favBtn.classList.toggle('active', added);
        favBtn.textContent = added ? '♥' : '♡';
        toast(added ? 'Додано в улюблені' : 'Видалено з улюблених');
        if (window.MyBodyApp?.refreshLibrary) window.MyBodyApp.refreshLibrary();
      });

      // Accordion toggle
      const toggle = body.querySelector('#detailTechToggle');
      const panel = body.querySelector('#detailTechPanel');
      const arrow = body.querySelector('#detailTechArrow');
      toggle?.addEventListener('click', () => {
        const open = panel.classList.toggle('open');
        arrow.textContent = open ? '⌄' : '›';
      });

      // Troubleshooting toggles
      body.querySelectorAll('[data-trouble]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = btn.getAttribute('data-trouble');
          const ans = body.querySelector(`#troubleAns_${idx}`);
          const isOpen = ans.style.display === 'block';
          ans.style.display = isOpen ? 'none' : 'block';
          btn.classList.toggle('active', !isOpen);
        });
      });

      // Alternative exercise links
      body.querySelectorAll('[data-open-ex]').forEach((btn) => {
        btn.addEventListener('click', () => {
          openExerciseCard(btn.getAttribute('data-open-ex'), opts);
        });
      });

      // Save note
      body.querySelector('#saveExNoteBtn')?.addEventListener('click', () => {
        const val = body.querySelector('#exPersonalNote').value;
        Store.setExerciseNote(ex.id, val);
        toast('Нотатку збережено');
      });

      // Card rest timer
      let remain = ex.defaultRest || 60;
      const disp = body.querySelector('#cardTimerDisplay');
      const startBtn = body.querySelector('#cardTimerStartBtn');
      const resetBtn = body.querySelector('#cardTimerResetBtn');
      startBtn?.addEventListener('click', () => {
        if (cardTimerInterval) {
          clearInterval(cardTimerInterval);
          cardTimerInterval = null;
          startBtn.textContent = 'Старт';
          return;
        }
        startBtn.textContent = 'Пауза';
        cardTimerInterval = setInterval(() => {
          remain -= 1;
          if (remain <= 0) {
            remain = 0;
            clearInterval(cardTimerInterval);
            cardTimerInterval = null;
            startBtn.textContent = 'Старт';
            toast('Відпочинок завершено!');
          }
          if (disp) disp.textContent = formatDuration(remain);
        }, 1000);
      });
      resetBtn?.addEventListener('click', () => {
        if (cardTimerInterval) {
          clearInterval(cardTimerInterval);
          cardTimerInterval = null;
        }
        remain = ex.defaultRest || 60;
        if (disp) disp.textContent = formatDuration(remain);
        if (startBtn) startBtn.textContent = 'Старт';
      });

      // Optional substitute callback
      body.querySelector('#modalSubBtn')?.addEventListener('click', () => {
        opts.onSubstitute();
      });
    });
  }

  /* Smart Exercise Substitution Modal */
  const SUB_REASONS = [
    { id: 'busy', label: 'Тренажер зайнятий' },
    { id: 'no_eq', label: 'У залі немає обладнання' },
    { id: 'hard', label: 'Мені складно виконувати цю вправу' },
    { id: 'no_feel', label: 'Я не відчуваю потрібні м’язи' },
    { id: 'knee_pain', label: 'Дискомфорт у колінах', isPain: true },
    { id: 'back_pain', label: 'Дискомфорт у спині', isPain: true },
    { id: 'other', label: 'Хочу іншу вправу' }
  ];

  function openSubstituteModal(exerciseId, onChoose, onSkip) {
    const ex = getById(exerciseId);
    if (!ex) return;
    const alts = (ex.alternatives || []).map((id) => getById(id)).filter(Boolean);

    const html = `
      <p class="text-sm muted" style="margin-top:0;">Обери причину заміни для <strong>${ex.uk}</strong>:</p>
      <div id="subReasons" class="mb-12">
        ${SUB_REASONS.map((r, i) => `
          <button class="trouble-chip ${i === 0 ? 'active' : ''}" data-reason="${r.id}" data-pain="${r.isPain ? '1' : '0'}">
            <span>${r.label}</span>
            <span>›</span>
          </button>
        `).join('')}
      </div>
      <div id="subPainWarning" class="danger-box mb-12" style="display:none;">
        При болю або дискомфорті не гарантується, що інша вправа буде повністю безпечною. Не виконуй рух через біль. Ти можеш пропустити цю вправу без негативної оцінки тренування.
      </div>
      <div class="fw-700 text-sm mb-8">Доречні альтернативи:</div>
      ${alts.map((alt) => `
        <div class="card-soft mb-8" style="padding:12px;">
          <div class="row" style="align-items:flex-start;">
            <div class="ex-thumb" style="width:56px;height:56px;">${renderIllustration(alt.illustration, 'end')}</div>
            <div class="ex-info">
              <div class="ex-name">${alt.uk}</div>
              <div class="ex-en">${alt.en}</div>
              <div class="text-xs muted">${alt.equipment}</div>
            </div>
          </div>
          <div class="row mt-8" style="gap:8px;">
            <button class="btn btn-primary btn-sm" style="flex:1;" data-pick-alt="${alt.id}">Вибрати</button>
            <button class="btn btn-outline btn-sm" data-view-alt="${alt.id}">Техніка</button>
          </div>
        </div>
      `).join('')}
      <button class="btn btn-soft btn-full mt-12" id="skipExBtn">Пропустити вправу без штрафу</button>
    `;

    openModal('Замінити вправу', html, (body) => {
      const warn = body.querySelector('#subPainWarning');
      body.querySelectorAll('[data-reason]').forEach((btn) => {
        btn.addEventListener('click', () => {
          body.querySelectorAll('[data-reason]').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          warn.style.display = btn.getAttribute('data-pain') === '1' ? 'block' : 'none';
        });
      });
      body.querySelectorAll('[data-pick-alt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const newId = btn.getAttribute('data-pick-alt');
          closeModal();
          onChoose(newId);
        });
      });
      body.querySelectorAll('[data-view-alt]').forEach((btn) => {
        btn.addEventListener('click', () => {
          openExerciseCard(btn.getAttribute('data-view-alt'));
        });
      });
      body.querySelector('#skipExBtn')?.addEventListener('click', () => {
        closeModal();
        if (onSkip) onSkip();
      });
    });
  }

  function openRirModal() {
    const html = `
      <p class="text-sm">${RIR_GUIDE.summary}</p>
      ${RIR_GUIDE.levels.map((l) => `
        <div class="card-soft mb-8" style="padding:12px 14px;">
          <div class="fw-700" style="color:var(--burgundy);">${l.code}</div>
          <div class="text-sm muted" style="margin-top:3px;">${l.desc}</div>
        </div>
      `).join('')}
      <div class="note-box mt-12">
        <strong>Як прогресувати:</strong> якщо в усіх підходах ти чисто виконуєш верхню межу повторень із потрібним запасом RIR та без дискомфорту — наступного тренування додай 1–2,5 кг (або зменш допоміжну вагу у гравітроні).
      </div>
    `;
    openModal(RIR_GUIDE.title, html);
  }

  function openDiaryAnalysisModal() {
    const html = `
      <div class="note-box mb-12">
        <div class="fw-700 mb-8" style="margin-bottom:4px;">${NUTRITION_NOTE.title}</div>
        <div>${NUTRITION_NOTE.body}</div>
      </div>
      <div class="fw-700 text-sm mb-8">Аналіз вправ із твого рукописного щоденника:</div>
      ${DIARY_ANALYSIS.map((d) => `
        <div class="card mb-8" style="padding:12px 14px;">
          <div class="row-between" style="align-items:flex-start;">
            <div class="fw-700 text-sm" style="flex:1;">${d.item}</div>
            <span class="badge badge-${d.color}">${d.status}</span>
          </div>
          <div class="text-xs muted mt-8" style="margin-top:6px;">${d.note}</div>
        </div>
      `).join('')}
    `;
    openModal('Аналіз щоденника та стратегія', html);
  }

  window.MyBodyUI = {
    toast,
    formatDuration,
    formatDateUK,
    formatShortDate,
    renderProgressRing,
    renderLineChart,
    openModal,
    closeModal,
    openExerciseCard,
    openSubstituteModal,
    openRirModal,
    openDiaryAnalysisModal
  };
})();
