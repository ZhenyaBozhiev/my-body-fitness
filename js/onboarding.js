/* ==========================================================================
   My Body — Product-Ready 5-Step Onboarding Wizard
   Collects user metrics, experience, goals, priorities, exclusions,
   training schedule, health notes & personal wishes.
   ========================================================================== */

(function () {
  const Store = window.MyBodyStore;
  const UI = window.MyBodyUI;

  const GOALS = [
    { id: 'recomp', title: 'Рекомпозиція тіла', sub: 'Більше тонусу й сили, гармонійні пропорції без жорстких дієт' },
    { id: 'glutes', title: 'Акцент на сідниці', sub: 'Округлість, об’єм і підтягнутий верх сідниць' },
    { id: 'strength', title: 'Сила та постава', sub: 'Сильна спина, впевнена техніка й здоровий кор' },
    { id: 'fatloss', title: 'М’яке зниження жирової маси', sub: 'Комфортний темп без агресивного дефіциту калорій' }
  ];

  const EXPERIENCE = [
    { id: 'beginner', title: 'Початковий рівень', sub: 'Освоюю тренажери та базову техніку' },
    { id: 'intermediate', title: 'Маю досвід у залі', sub: 'Вже є досвід із вільними вагами й основними тренажерами' },
    { id: 'advanced', title: 'Впевнений рівень', sub: 'Регулярні тренування й робота з прогресією ваг' }
  ];

  const PRIORITIES = [
    { id: 'glutes', label: 'Сідниці' },
    { id: 'hamstrings', label: 'Задня поверхня стегна' },
    { id: 'posture', label: 'Спина та постава' },
    { id: 'core', label: 'Живіт і глибокий кор' },
    { id: 'arms', label: 'Руки та плечі' },
    { id: 'legs_tone', label: 'Стрункі підтягнуті ноги' }
  ];

  const PREFERENCES = [
    { id: 'no_calves', label: 'Без вправ на литки' },
    { id: 'less_quads', label: 'Мінімум об’єму квадрицепсів' },
    { id: 'back_care', label: 'Берегти поперек і спину' },
    { id: 'knee_care', label: 'Берегти коліна' },
    { id: 'no_jumps', label: 'Без стрибків і степера' },
    { id: 'no_heavy_abs', label: 'Без інтенсивних скручувань' }
  ];

  const WEEKDAYS = [
    { d: 1, lbl: 'Пн' }, { d: 2, lbl: 'Вт' }, { d: 3, lbl: 'Ср' },
    { d: 4, lbl: 'Чт' }, { d: 5, lbl: 'Пт' }, { d: 6, lbl: 'Сб' }, { d: 0, lbl: 'Нд' }
  ];

  const TOTAL_STEPS = 5;
  let step = 0; // 0..4
  let draft = null;

  function initDraft() {
    const st = Store.getState();
    draft = {
      name: st.profile.name || '',
      gender: st.profile.gender || 'Жіноча',
      age: st.profile.age || 20,
      height: st.profile.height || 160,
      weight: st.profile.weight || 52,
      experience: st.profile.experience || 'intermediate',
      mainGoal: st.profile.mainGoal || 'recomp',
      priorities: [...(st.profile.priorities || ['glutes', 'hamstrings', 'posture', 'core', 'arms'])],
      preferences: [...(st.profile.preferences || ['no_calves', 'less_quads', 'back_care', 'knee_care', 'no_jumps'])],
      trainingDays: [...(st.profile.trainingDays || [1, 3, 5])],
      startDate: st.settings.startDate || Store.toISODate(new Date()),
      durationPref: st.profile.durationPref || '60–90 хв',
      healthNote: st.profile.healthNote || '',
      wishes: st.profile.wishes || ''
    };
  }

  function open(startAt = 0) {
    initDraft();
    step = startAt;
    const overlay = document.getElementById('onboardingOverlay');
    if (!overlay) return;
    overlay.classList.add('open');
    document.body.classList.add('no-scroll');
    render();
  }

  function close() {
    const overlay = document.getElementById('onboardingOverlay');
    if (overlay) overlay.classList.remove('open');
    document.body.classList.remove('no-scroll');
  }

  function saveDraftToStore() {
    const st = Store.getState();
    const goalObj = GOALS.find((g) => g.id === draft.mainGoal) || GOALS[0];
    const prioLabels = PRIORITIES.filter((p) => draft.priorities.includes(p.id)).map((p) => p.label);

    st.profile.name = draft.name.trim() || 'Користувач';
    st.profile.gender = draft.gender;
    st.profile.age = Number(draft.age) || 20;
    st.profile.height = Number(draft.height) || 160;
    st.profile.weight = Number(draft.weight) || 52;
    st.profile.experience = draft.experience;
    st.profile.mainGoal = draft.mainGoal;
    st.profile.priorities = [...draft.priorities];
    st.profile.preferences = [...draft.preferences];
    st.profile.trainingDays = [...draft.trainingDays];
    st.profile.durationPref = draft.durationPref;
    st.profile.healthNote = draft.healthNote.trim();
    st.profile.wishes = draft.wishes.trim();
    st.profile.goalNote = `${goalObj.title}. Пріоритети: ${prioLabels.join(', ') || 'загальний тонус'}.`;
    st.settings.startDate = draft.startDate || st.settings.startDate;
    st.onboardingCompleted = true;
    Store.saveState();
  }

  function render() {
    const overlay = document.getElementById('onboardingOverlay');
    if (!overlay) return;
    const pct = ((step + 1) / TOTAL_STEPS) * 100;

    let bodyHtml = '';
    let footerHtml = '';

    /* -------- STEP 0: WELCOME -------- */
    if (step === 0) {
      bodyHtml = `
        <div class="ob-hero-icon">
          <svg viewBox="0 0 64 64" width="48" height="48">
            <path d="M32 10 C42 10 48 18 48 27 C48 35 42 41 34 45 C44 49 50 56 50 60" fill="none" stroke="#733D51" stroke-width="5" stroke-linecap="round"/>
            <path d="M32 10 C22 10 16 18 16 27 C16 35 22 41 30 45 C20 49 14 56 14 60" fill="none" stroke="#C98298" stroke-width="5" stroke-linecap="round"/>
            <circle cx="32" cy="10" r="4.5" fill="#733D51"/>
          </svg>
        </div>
        <div style="text-align:center;">
          <span class="brand-pill" style="margin-bottom:12px;">MY BODY · 8 ТИЖНІВ</span>
          <h1 class="ob-title">Твоє тіло.<br>Твій ритм. Твій план.</h1>
          <p class="ob-subtitle">За 1 хвилину налаштуй застосунок під свої параметри, цілі, побажання та комфорт під час тренувань у залі.</p>
        </div>

        <div class="ob-feature">
          <div class="ob-feature-dot">1</div>
          <div>
            <div class="fw-700 text-sm">Персональна програма на 24 тренування</div>
            <div class="text-xs muted">Фокус на твої пріоритети з розумною прогресією за принципом RIR.</div>
          </div>
        </div>
        <div class="ob-feature">
          <div class="ob-feature-dot">2</div>
          <div>
            <div class="fw-700 text-sm">Техніка кожної вправи та анатомія</div>
            <div class="text-xs muted">Схеми руху, підсвічування м’язів, помилки й блок «Що я роблю не так?».</div>
          </div>
        </div>
        <div class="ob-feature">
          <div class="ob-feature-dot">3</div>
          <div>
            <div class="fw-700 text-sm">Зручний трекер для залу та iPhone</div>
            <div class="text-xs muted">Робочі ваги, таймер відпочинку, розумна заміна вправ і приватне збереження даних.</div>
          </div>
        </div>
      `;
      footerHtml = `
        <button class="btn btn-primary btn-full" id="obNextBtn">Почати налаштування</button>
        <div class="row mt-8" style="gap:8px;justify-content:center;">
          <button class="btn btn-ghost btn-sm" id="obSkipBtn">Пропустити</button>
          <label class="btn btn-ghost btn-sm" style="cursor:pointer;">
            Імпорт JSON
            <input type="file" accept="application/json,.json" id="obImportInput" hidden>
          </label>
        </div>
      `;
    }

    /* -------- STEP 1: PERSONAL METRICS -------- */
    if (step === 1) {
      bodyHtml = `
        <p class="eyebrow">Крок 1 із 4</p>
        <h2 class="ob-title" style="font-size:24px;">Розкажи трохи про себе</h2>
        <p class="ob-subtitle">Ці дані залишаються виключно на твоєму пристрої й допомагають персоналізувати інтерфейс.</p>

        <div class="field">
          <label for="obName">Ім’я</label>
          <input id="obName" class="input" placeholder="Наприклад: Діана" value="${draft.name}">
        </div>

        <div class="field">
          <label>Стать</label>
          <div class="ob-chips" style="margin-bottom:0;">
            ${['Жіноча', 'Чоловіча', 'Не вказувати'].map((g) => `
              <button type="button" class="chip ${draft.gender === g ? 'active' : ''}" data-ob-gender="${g}">${g}</button>
            `).join('')}
          </div>
        </div>

        <div class="grid-3">
          <div class="field">
            <label for="obAge">Вік</label>
            <input id="obAge" type="number" inputmode="numeric" min="14" max="90" class="input" value="${draft.age}">
          </div>
          <div class="field">
            <label for="obHeight">Зріст (см)</label>
            <input id="obHeight" type="number" inputmode="numeric" min="120" max="220" class="input" value="${draft.height}">
          </div>
          <div class="field">
            <label for="obWeight">Вага (кг)</label>
            <input id="obWeight" type="number" step="0.1" inputmode="decimal" min="30" max="200" class="input" value="${draft.weight}">
          </div>
        </div>

        <div class="field mt-12">
          <label>Твій рівень підготовки</label>
          ${EXPERIENCE.map((e) => `
            <button type="button" class="ob-option-card ${draft.experience === e.id ? 'active' : ''}" data-ob-exp="${e.id}">
              <div>
                <div class="opt-title">${e.title}</div>
                <div class="opt-sub">${e.sub}</div>
              </div>
              <span class="ob-check-circle">✓</span>
            </button>
          `).join('')}
        </div>
      `;
      footerHtml = `<button class="btn btn-primary btn-full" id="obNextBtn">Далі →</button>`;
    }

    /* -------- STEP 2: GOALS & PRIORITIES -------- */
    if (step === 2) {
      bodyHtml = `
        <p class="eyebrow">Крок 2 із 4</p>
        <h2 class="ob-title" style="font-size:24px;">Твої цілі та пріоритети</h2>
        <p class="ob-subtitle">Обери головний фокус, пріоритетні зони та обмеження, які хочеш враховувати.</p>

        <div class="field">
          <label>Головна мета</label>
          ${GOALS.map((g) => `
            <button type="button" class="ob-option-card ${draft.mainGoal === g.id ? 'active' : ''}" data-ob-goal="${g.id}">
              <div>
                <div class="opt-title">${g.title}</div>
                <div class="opt-sub">${g.sub}</div>
              </div>
              <span class="ob-check-circle">✓</span>
            </button>
          `).join('')}
        </div>

        <div class="field">
          <label>Пріоритетні зони (можна кілька)</label>
          <div class="ob-chips">
            ${PRIORITIES.map((p) => `
              <button type="button" class="chip ${draft.priorities.includes(p.id) ? 'active' : ''}" data-ob-prio="${p.id}">${p.label}</button>
            `).join('')}
          </div>
        </div>

        <div class="field">
          <label>Побажання та акценти безпеки</label>
          <div class="ob-chips" style="margin-bottom:0;">
            ${PREFERENCES.map((p) => `
              <button type="button" class="chip ${draft.preferences.includes(p.id) ? 'active' : ''}" data-ob-pref="${p.id}">${p.label}</button>
            `).join('')}
          </div>
        </div>
      `;
      footerHtml = `<button class="btn btn-primary btn-full" id="obNextBtn">Далі →</button>`;
    }

    /* -------- STEP 3: SCHEDULE & WISHES -------- */
    if (step === 3) {
      bodyHtml = `
        <p class="eyebrow">Крок 3 із 4</p>
        <h2 class="ob-title" style="font-size:24px;">Графік і побажання</h2>
        <p class="ob-subtitle">Налаштуй зручні дні для 3 тренувань на тиждень та запиши будь-які індивідуальні нюанси.</p>

        <div class="field">
          <label>Обери 3 дні тренувань (обрано: ${draft.trainingDays.length})</label>
          <div class="ob-chips" style="margin-bottom:4px;">
            ${WEEKDAYS.map((w) => `
              <button type="button" class="chip ${draft.trainingDays.includes(w.d) ? 'active' : ''}" data-ob-day="${w.d}">${w.lbl}</button>
            `).join('')}
          </div>
          <div class="text-xs faint">Найкраще залишати 1–3 дні відпочинку між тренуваннями ніг.</div>
        </div>

        <div class="grid-2 mt-12">
          <div class="field">
            <label for="obStartDate">Дата початку</label>
            <input id="obStartDate" type="date" class="input" value="${draft.startDate}">
          </div>
          <div class="field">
            <label for="obDuration">Тривалість</label>
            <select id="obDuration" class="input">
              <option value="45–60 хв" ${draft.durationPref === '45–60 хв' ? 'selected' : ''}>45–60 хв</option>
              <option value="60–90 хв" ${draft.durationPref === '60–90 хв' ? 'selected' : ''}>60–90 хв</option>
            </select>
          </div>
        </div>

        <div class="field">
          <label for="obHealth">Самопочуття, спина або коліна (необов’язково)</label>
          <textarea id="obHealth" class="input" placeholder="Наприклад: іноді дискомфорт у попереку або колінах при глибоких присіданнях">${draft.healthNote}</textarea>
          <div class="text-xs faint mt-8" style="margin-top:4px;">Залиш поле порожнім, якщо немає особливих нюансів. Застосунок не встановлює діагнозів і не призначає лікування.</div>
        </div>

        <div class="field">
          <label for="obWishes">Твої особисті побажання (необов’язково)</label>
          <textarea id="obWishes" class="input" placeholder="Наприклад: люблю кросовер, хочу навчитися чисто робити Hip Thrust без дискомфорту...">${draft.wishes}</textarea>
        </div>
      `;
      footerHtml = `<button class="btn btn-primary btn-full" id="obNextBtn">Сформувати мій план →</button>`;
    }

    /* -------- STEP 4: SUMMARY -------- */
    if (step === 4) {
      const goalObj = GOALS.find((g) => g.id === draft.mainGoal) || GOALS[0];
      const expObj = EXPERIENCE.find((e) => e.id === draft.experience) || EXPERIENCE[1];
      const prioLabels = PRIORITIES.filter((p) => draft.priorities.includes(p.id)).map((p) => p.label);
      const prefLabels = PREFERENCES.filter((p) => draft.preferences.includes(p.id)).map((p) => p.label);
      const dayLabels = WEEKDAYS.filter((w) => draft.trainingDays.includes(w.d)).map((w) => w.lbl).join(', ');

      bodyHtml = `
        <div class="ob-hero-icon" style="width:68px;height:68px;margin:8px auto 12px;border-radius:22px;">
          <span style="font-size:28px;color:var(--burgundy);font-weight:800;">✓</span>
        </div>
        <div style="text-align:center;">
          <p class="eyebrow">Крок 4 із 4 · Готово</p>
          <h2 class="ob-title" style="font-size:24px;">${draft.name.trim() ? `${draft.name.trim()}, твій план готовий!` : 'Твій персональний план готовий!'}</h2>
          <p class="ob-subtitle">8 тижнів, 24 структуровані тренування без зайвого стресу та з турботою про спину й коліна.</p>
        </div>

        <div class="card mb-12" style="padding:14px 16px;">
          <div class="ob-summary-row">
            <span class="ob-summary-key">Параметри</span>
            <span class="ob-summary-val">${draft.age} р. · ${draft.height} см · ${draft.weight} кг</span>
          </div>
          <div class="ob-summary-row">
            <span class="ob-summary-key">Рівень</span>
            <span class="ob-summary-val">${expObj.title}</span>
          </div>
          <div class="ob-summary-row">
            <span class="ob-summary-key">Головна мета</span>
            <span class="ob-summary-val">${goalObj.title}</span>
          </div>
          <div class="ob-summary-row">
            <span class="ob-summary-key">Графік</span>
            <span class="ob-summary-val">${dayLabels || 'Пн, Ср, Пт'} · ${draft.durationPref}</span>
          </div>
          <div class="ob-summary-row">
            <span class="ob-summary-key">Старт програми</span>
            <span class="ob-summary-val">${UI.formatDateUK(draft.startDate)}</span>
          </div>
        </div>

        ${prioLabels.length ? `
          <div class="card-soft mb-12" style="padding:12px 14px;">
            <div class="text-xs fw-700" style="color:var(--burgundy);margin-bottom:6px;">ПРІОРИТЕТНІ ЗОНИ</div>
            <div class="ob-chips" style="margin-bottom:0;">
              ${prioLabels.map((l) => `<span class="badge badge-rose">${l}</span>`).join('')}
            </div>
          </div>
        ` : ''}

        ${prefLabels.length ? `
          <div class="card-soft mb-12" style="padding:12px 14px;">
            <div class="text-xs fw-700" style="color:var(--text-secondary);margin-bottom:6px;">ВРАХОВАНІ ПОБАЖАННЯ</div>
            <div class="ob-chips" style="margin-bottom:0;">
              ${prefLabels.map((l) => `<span class="badge badge-beige">${l}</span>`).join('')}
            </div>
          </div>
        ` : ''}

        ${draft.wishes.trim() ? `
          <div class="note-box text-sm">
            <strong>Твоє побажання:</strong> ${draft.wishes.trim()}
          </div>
        ` : ''}

        <div class="text-xs faint mt-12" style="text-align:center;">
          Усі параметри можна будь-коли змінити у розділі «Профіль». Поточний прогрес починається з 0/24 тренувань.
        </div>
      `;
      footerHtml = `<button class="btn btn-primary btn-full" id="obFinishBtn">Перейти до моєї програми</button>`;
    }

    overlay.innerHTML = `
      <div class="ob-topbar">
        <button class="btn btn-ghost btn-sm" id="obBackBtn" style="visibility:${step > 0 ? 'visible' : 'hidden'};padding-left:0;">← Назад</button>
        <div class="ob-progress-track"><div class="ob-progress-fill" style="width:${pct}%"></div></div>
        <span class="text-xs faint fw-700" style="width:36px;text-align:right;">${step + 1}/${TOTAL_STEPS}</span>
      </div>
      <div class="ob-scroll">${bodyHtml}</div>
      <div class="ob-footer">${footerHtml}</div>
    `;

    bindEvents(overlay);
  }

  function syncTextFields(overlay) {
    const nameEl = overlay.querySelector('#obName');
    const ageEl = overlay.querySelector('#obAge');
    const hEl = overlay.querySelector('#obHeight');
    const wEl = overlay.querySelector('#obWeight');
    const startEl = overlay.querySelector('#obStartDate');
    const durEl = overlay.querySelector('#obDuration');
    const healthEl = overlay.querySelector('#obHealth');
    const wishEl = overlay.querySelector('#obWishes');

    if (nameEl) draft.name = nameEl.value;
    if (ageEl) draft.age = ageEl.value;
    if (hEl) draft.height = hEl.value;
    if (wEl) draft.weight = wEl.value;
    if (startEl) draft.startDate = startEl.value;
    if (durEl) draft.durationPref = durEl.value;
    if (healthEl) draft.healthNote = healthEl.value;
    if (wishEl) draft.wishes = wishEl.value;
  }

  function bindEvents(overlay) {
    overlay.querySelector('#obBackBtn')?.addEventListener('click', () => {
      syncTextFields(overlay);
      if (step > 0) { step -= 1; render(); }
    });

    overlay.querySelector('#obNextBtn')?.addEventListener('click', () => {
      syncTextFields(overlay);
      if (step === 1 && !draft.name.trim()) {
        draft.name = 'Друже';
      }
      if (step < TOTAL_STEPS - 1) { step += 1; render(); }
    });

    overlay.querySelector('#obSkipBtn')?.addEventListener('click', () => {
      const st = Store.getState();
      if (!st.profile.name) st.profile.name = 'Діана';
      st.onboardingCompleted = true;
      Store.saveState();
      close();
      if (window.MyBodyApp?.switchTab) window.MyBodyApp.switchTab('home');
    });

    overlay.querySelector('#obImportInput')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          Store.importJSON(String(reader.result));
          const st = Store.getState();
          st.onboardingCompleted = true;
          Store.saveState();
          UI.toast('Дані успішно відновлено');
          close();
          if (window.MyBodyApp?.applyTheme) window.MyBodyApp.applyTheme();
          if (window.MyBodyApp?.switchTab) window.MyBodyApp.switchTab('home');
        } catch (err) {
          UI.toast('Помилка читання JSON-файлу');
        }
      };
      reader.readAsText(file);
    });

    overlay.querySelector('#obFinishBtn')?.addEventListener('click', () => {
      saveDraftToStore();
      if (window.MyBodyProgram?.rebuildForProfile) {
        window.MyBodyProgram.rebuildForProfile(Store.getState().profile);
      }
      close();
      UI.toast('Персональний план збережено!');
      if (window.MyBodyApp?.switchTab) window.MyBodyApp.switchTab('home');
    });

    overlay.querySelectorAll('[data-ob-gender]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncTextFields(overlay);
        draft.gender = btn.getAttribute('data-ob-gender');
        render();
      });
    });

    overlay.querySelectorAll('[data-ob-exp]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncTextFields(overlay);
        draft.experience = btn.getAttribute('data-ob-exp');
        render();
      });
    });

    overlay.querySelectorAll('[data-ob-goal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.mainGoal = btn.getAttribute('data-ob-goal');
        render();
      });
    });

    overlay.querySelectorAll('[data-ob-prio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-ob-prio');
        const idx = draft.priorities.indexOf(id);
        if (idx === -1) draft.priorities.push(id);
        else draft.priorities.splice(idx, 1);
        render();
      });
    });

    overlay.querySelectorAll('[data-ob-pref]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-ob-pref');
        const idx = draft.preferences.indexOf(id);
        if (idx === -1) draft.preferences.push(id);
        else draft.preferences.splice(idx, 1);
        render();
      });
    });

    overlay.querySelectorAll('[data-ob-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        syncTextFields(overlay);
        const d = Number(btn.getAttribute('data-ob-day'));
        const idx = draft.trainingDays.indexOf(d);
        if (idx !== -1 && draft.trainingDays.length > 1) draft.trainingDays.splice(idx, 1);
        else if (idx === -1) {
          if (draft.trainingDays.length >= 3) draft.trainingDays.shift();
          draft.trainingDays.push(d);
        }
        render();
      });
    });
  }

  window.MyBodyOnboarding = {
    open,
    close,
    GOALS,
    EXPERIENCE,
    PRIORITIES,
    PREFERENCES
  };
})();
