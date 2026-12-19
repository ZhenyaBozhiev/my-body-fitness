/* ==========================================================================
   My Body — 8-Week / 24-Workout Personalized Program Engine
   Supports 3 dynamic program modes based on onboarding goals & priorities:
     1) glute_focus       (original program preserved intact!)
     2) upper_strength    (when glutes not prioritized & strength/posture/arms focus)
     3) balanced_fullbody (balanced recomp / fat loss / general tone)
   Zero calf isolation. Zero high-volume crunches. Knee & back aware.
   ========================================================================== */

(function () {
  const PHASES = [
    {
      weeks: [1, 2],
      name: 'Тижні 1–2: Адаптація та техніка',
      rir: '3 RIR (3 повторення в запасі)',
      goal: 'Перевірити техніку, підібрати комфортні робочі ваги без болю у спині та колінах і сформувати стабільний ритм.',
      progressionTip: 'Не поспішай збільшувати вагу. Працюй плавно з контрольованим темпом та якісною паузою у піковому скороченні.'
    },
    {
      weeks: [3, 4],
      name: 'Тижні 3–4: Поступове нарощування',
      rir: '2–3 RIR (2–3 повторення в запасі)',
      goal: 'Збільшити кількість якісних повторень у діапазоні або додати мінімальну вагу (+1–2,5 кг), якщо техніка залишається чистою.',
      progressionTip: 'Якщо у всіх підходах легко виконуєш верхню межу повторень — час трохи додати вагу наступного разу.'
    },
    {
      weeks: [5, 6],
      name: 'Тижні 5–6: Розвиток сили та форми',
      rir: '1–2 RIR (1–2 повторення в запасі)',
      goal: 'Поглибити стимул відповідно до обраних пріоритетів на основі фактичного прогресу.',
      progressionTip: 'Основні вправи залишаються незмінними, щоб було зручно відстежувати ріст сили й якості руху.'
    },
    {
      weeks: [7, 8],
      name: 'Тижні 7–8: Закріплення та оцінка результату',
      rir: '2 RIR (7 тиждень пік, 8 тиждень — комфортне закріплення)',
      goal: 'Закріпити результати 8 тижнів, оцінити силові показники, самопочуття та пропорції тіла.',
      progressionTip: 'На 8-му тижні прислухайся до відновлення: можна трохи зменшити вагу або залишити 2–3 повторення в запасі.'
    }
  ];

  function getPhase(week) {
    return PHASES.find((p) => p.weeks.includes(week)) || PHASES[0];
  }

  function detectProgramMode(profile) {
    if (!profile) return 'glute_focus';
    const prios = profile.priorities || [];
    const goal = profile.mainGoal || 'recomp';
    if (goal === 'glutes' || prios.includes('glutes')) return 'glute_focus';
    const upperFocus = prios.includes('posture') || prios.includes('arms') || prios.includes('core');
    if (goal === 'strength' || (upperFocus && !prios.includes('legs_tone'))) return 'upper_strength';
    return 'balanced_fullbody';
  }

  const TEMPLATES = {
    glute_focus: {
      A: {
        code: 'A',
        title: 'Сідниці та задня поверхня стегна',
        shortTitle: 'Сідниці + Задня поверхня',
        duration: '65–80 хв',
        goal: 'Максимальний стимул для великого й середнього сідничних м’язів та балансу задньої поверхні стегна без зайвого об’єму квадрицепса.',
        warmup: [
          '5 хв легкої ходьби на доріжці без великого нахилу (комфортний темп).',
          'Кішка–Корова: 8 повільних циклів.',
          'Мобільність кульшових 90/90: 6 перекатів у кожен бік.',
          'Бічна ходьба з резинкою: 1–2 підходи × 12 кроків у кожен бік.',
          'Підготовчий підхід Hip Thrust з легкою вагою: 1 × 10.'
        ],
        cooldown: [
          'М’яка розтяжка сідниць лежачи (поза «четвірки») по 30 с на сторону.',
          'Розтяжка задньої поверхні стегна лежачи або сидячи без округлення спини — 30 с.',
          'Кішка–Корова: 5 спокійних циклів для розвантаження попереку.'
        ],
        recovery: 'Пий достатньо води, зроби акцент на білок після тренування й сон 7–9 годин. Помірна кріпатура сідниць через 24–48 годин — норма.'
      },
      B: {
        code: 'B',
        title: 'Верхня частина тіла та кор',
        shortTitle: 'Верх + Постава + Кор',
        duration: '60–75 хв',
        goal: 'Сильна спина, рівна постава, витончена лінія плечей і підтягнуті руки з фокусом на баланс тягових і жимових рухів.',
        warmup: [
          '5 хв легкого кардіо (орбітрек або легка ходьба без нахилу).',
          'Розведення резинки перед грудьми: 2 × 12–15.',
          'Кругові рухи плечима та грудним відділом: 1 хв.',
          'Підготовчий підхід тяги верхнього блока з мінімальною вагою: 1 × 12.'
        ],
        cooldown: [
          'Легке розкриття грудних м’язів у дверному отворі або біля рами — 30 с.',
          'М’яка розтяжка найширших м’язів, тримаючись за стійку — по 25 с.',
          'Спокійні 5 глибоких вдихів через ніс із довгим видихом.'
        ],
        recovery: 'Після тренування верху плечі та спина мають відчувати приємний тонус, без затиску в шиї.'
      },
      C: {
        code: 'C',
        title: 'Сідниці, ноги та стабілізація корпуса',
        shortTitle: 'Сідниці + Ноги + Кор',
        duration: '65–80 хв',
        goal: 'Одностороннє опрацювання сідниць для округлості та симетрії, зміцнення стабільності колін і глибокого кора.',
        warmup: [
          '5 хв легкої ходьби без високого нахилу.',
          'Мобільність кульшових 90/90: 6 перекатів на сторону.',
          'Контроль нахилу таза лежачи: 1 × 10.',
          'Сідничний місток без ваги з паузою 2 с: 1 × 12.'
        ],
        cooldown: [
          'Розтяжка передньої поверхні стегна й згиначів стегна — по 30 с.',
          'М’яка розтяжка сідниць — по 30 с.',
          'Поза дитини на килимку — 45 с із глибоким диханням у ребра.'
        ],
        recovery: 'Між тренуваннями ніг (Пн і Пт) передбачено 3 повних дні відновлення — це оптимально для прогресу та захисту колін.'
      }
    },

    upper_strength: {
      A: {
        code: 'A',
        title: 'Спина, плечі та постава',
        shortTitle: 'Спина + Плечі + Постава',
        duration: '60–75 хв',
        goal: 'Розвиток сили спини, формування рівної постави та здорових плечей із контролем кора.',
        warmup: [
          '5 хв легкої розминки (ходьба або орбітрек).',
          'Розведення резинки перед грудьми: 2 × 15.',
          'Кішка–Корова: 8 циклів для рухливості грудного відділу.',
          'Підготовчий підхід тяги верхнього блока: 1 × 12.'
        ],
        cooldown: [
          'Розтяжка найширших м’язів біля стійки — по 30 с.',
          'М’яке розкриття грудного відділу — 30 с.'
        ],
        recovery: 'Слідкуй за розслабленням шиї та трапецій після тренування й відпочивай 7–9 годин.'
      },
      B: {
        code: 'B',
        title: 'Ноги, баланс і стабільність кора',
        shortTitle: 'Ноги + Баланс + Кор',
        duration: '55–70 хв',
        goal: 'Збалансована сила ніг без перевантаження колін та глибока стабілізація корпуса.',
        warmup: [
          '5 хв легкої ходьби без нахилу.',
          'Мобільність кульшових 90/90: 6 перекатів на сторону.',
          'Кішка–Корова: 8 циклів.',
          'Підготовчий підхід жиму ногами з легкою вагою: 1 × 12.'
        ],
        cooldown: [
          'М’яка розтяжка задньої та передньої поверхні стегна — по 30 с.',
          'Поза дитини — 45 с.'
        ],
        recovery: 'Тримай водний баланс і легку активність (прогулянки) у дні відпочинку.'
      },
      C: {
        code: 'C',
        title: 'Груди, руки та функціональний кор',
        shortTitle: 'Груди + Руки + Кор',
        duration: '60–75 хв',
        goal: 'Збалансований розвиток жимової сили, підтягнутих рук і стабільного центра тіла.',
        warmup: [
          '5 хв легкого кардіо.',
          'Кругові рухи плечима та розведення резинки: 2 × 12.',
          'Підготовчий підхід жиму гантелей лежачи: 1 × 12.'
        ],
        cooldown: [
          'М’яка розтяжка грудей, трицепса та біцепса — по 25 с.',
          'Спокійне дихання 5 циклів.'
        ],
        recovery: 'Достатня кількість білка та повноцінний сон допоможуть швидко відновити силу рук і корпуса.'
      }
    },

    balanced_fullbody: {
      A: {
        code: 'A',
        title: 'Нижня частина тіла та кор',
        shortTitle: 'Ноги + Кор',
        duration: '60–75 хв',
        goal: 'Рівномірне зміцнення ніг, задньої поверхні стегна та стабільного кора без надмірного навантаження на поперек.',
        warmup: [
          '5 хв легкої ходьби без великого нахилу.',
          'Кішка–Корова: 8 циклів.',
          'Мобільність кульшових 90/90: 6 перекатів на сторону.',
          'Підготовчий підхід румунської тяги з легкою вагою: 1 × 10.'
        ],
        cooldown: [
          'Розтяжка задньої та передньої поверхні стегна — по 30 с.',
          'Кішка–Корова: 5 циклів.'
        ],
        recovery: 'Вода, білок та спокійна прогулянка допоможуть комфортно відновитися до наступного тренування.'
      },
      B: {
        code: 'B',
        title: 'Верхня частина тіла та постава',
        shortTitle: 'Верх + Постава',
        duration: '60–75 хв',
        goal: 'Гармонійний розвиток спини, плечей, грудей і рук для здорової постави й тонусу.',
        warmup: [
          '5 хв легкого кардіо.',
          'Розведення резинки перед грудьми: 2 × 15.',
          'Підготовчий підхід тяги верхнього блока: 1 × 12.'
        ],
        cooldown: [
          'Розкриття грудного відділу та м’яка розтяжка спини — по 30 с.',
          '5 спокійних глибоких вдихів.'
        ],
        recovery: 'Намагайся уникати затиску в шиї протягом дня після тренування.'
      },
      C: {
        code: 'C',
        title: 'Все тіло: сила, баланс і тонус',
        shortTitle: 'Full Body · Тонус',
        duration: '60–75 хв',
        goal: 'Комплексне тренування всього тіла для рекомпозиції, витривалості та координації.',
        warmup: [
          '5 хв легкої ходьби.',
          'Мобільність 90/90 та розведення резинки — по 1 підходу.',
          'Контроль нахилу таза лежачи: 1 × 10.'
        ],
        cooldown: [
          'Легка розтяжка спини, стегон і плечей — по 25–30 с.',
          'Поза дитини — 45 с.'
        ],
        recovery: 'Дві доби відпочинку перед новим тижнем забезпечать якісну адаптацію м’язів.'
      }
    }
  };

  function makeExercisesForMode(mode, code, week) {
    const isAdapt = week <= 2;
    const isBuild = week >= 3 && week <= 4;
    const isPeak = week >= 5 && week <= 7;
    const sets34 = isAdapt ? 3 : 4;

    if (mode === 'glute_focus') {
      if (code === 'A') {
        return [
          { id: 'hip_thrust', sets: sets34, reps: isBuild ? '10–12' : '8–12', rest: 120, tempo: '2-2-1-0', weightHint: isAdapt ? '20–30 кг сумарно (підбір)' : 'Орієнтир на попередній запис + 1–2,5 кг' },
          { id: 'dumbbell_rdl', sets: sets34, reps: '10–12', rest: 105, tempo: '3-1-1-0', weightHint: isAdapt ? '5–7 кг (за 1 гантель)' : 'Робоча вага (за 1 гантель)' },
          { id: 'cable_kickback', sets: 3, reps: '12–15 на ногу', rest: 60, tempo: '2-1-2-0', weightHint: 'Легка/помірна вага стеку' },
          { id: 'leg_curl', sets: 3, reps: '10–12', rest: 75, tempo: '2-1-2-0', weightHint: isAdapt ? '12–15 кг (перевірка тренажера)' : 'Фактична робоча вага' },
          { id: 'hip_abduction_machine', sets: 3, reps: '12–15', rest: 60, tempo: '2-1-2-0', weightHint: isAdapt ? '30–35 кг (з контролем паузи)' : '35–40+ кг за самопочуттям' },
          { id: 'dead_bug', sets: isPeak ? 3 : 2, reps: '8–10 на сторону', rest: 45, tempo: '3-1-2-0', weightHint: 'Власна вага' }
        ];
      }
      if (code === 'B') {
        return [
          { id: 'lat_pulldown', sets: sets34, reps: '10–12', rest: 90, tempo: '2-1-2-0', weightHint: isAdapt ? '10–15 кг' : 'Фактична робоча вага' },
          { id: 'seated_row', sets: 3, reps: '10–12', rest: 90, tempo: '2-1-2-0', weightHint: isAdapt ? '12–15 кг' : '15–20+ кг за технікою' },
          { id: 'dumbbell_bench_press', sets: 3, reps: '10–12', rest: 75, tempo: '2-1-1-0', weightHint: isAdapt ? '4–6 кг (за 1 гантель)' : 'Робоча вага' },
          { id: 'dumbbell_ohp', sets: 3, reps: '10–12', rest: 75, tempo: '2-0-1-0', weightHint: isAdapt ? '3–4 кг (за 1 гантель)' : '4+ кг за технікою' },
          { id: 'face_pull', sets: 3, reps: '12–15', rest: 60, tempo: '2-1-2-0', weightHint: 'Легка вага — без ривків' },
          { id: 'tricep_pushdown', sets: 3, reps: '12–15', rest: 60, tempo: '2-1-2-0', weightHint: 'Комфортна вага стеку' },
          { id: 'bicep_curl', sets: 3, reps: '10–12 на руку', rest: 60, tempo: '2-1-2-0', weightHint: isAdapt ? '4–5 кг (за 1 гантель)' : '5+ кг' }
        ];
      }
      return [
        { id: 'bulgarian_split_squat', sets: 3, reps: '8–10 на ногу', rest: 90, tempo: '3-1-1-0', weightHint: isAdapt ? 'Власна вага або 3–4 кг (за 1 гантель)' : 'Фактична робоча вага' },
        { id: 'b_stance_rdl', sets: 3, reps: '10–12 на ногу', rest: 90, tempo: '3-1-1-0', weightHint: isAdapt ? '4–6 кг (за 1 гантель)' : 'Фактична робоча вага' },
        { id: 'back_ext_45', sets: 3, reps: '12–15', rest: 90, tempo: '2-1-2-0', weightHint: isAdapt ? 'Власна вага' : 'Власна вага або диск 2,5–5 кг' },
        { id: 'cable_abduction', sets: 3, reps: '12–15 на ногу', rest: 60, tempo: '2-1-2-0', weightHint: 'Легка вага стеку' },
        { id: 'lateral_raise', sets: 3, reps: '12–15', rest: 60, tempo: '2-1-2-0', weightHint: '2–3 кг (за 1 гантель)' },
        { id: 'pallof_press', sets: 3, reps: '10–12 на сторону', rest: 45, tempo: '2-2-2-0', weightHint: 'Легка вага стеку' },
        { id: 'bird_dog', sets: 2, reps: '8–10 на сторону', rest: 45, tempo: '2-2-2-0', weightHint: 'Власна вага' }
      ];
    }

    if (mode === 'upper_strength') {
      if (code === 'A') {
        return [
          { id: 'lat_pulldown', sets: sets34, reps: '8–12', rest: 90, tempo: '2-1-2-0', weightHint: 'Комфортна робоча вага' },
          { id: 'seated_row', sets: sets34, reps: '10–12', rest: 90, tempo: '2-1-2-0', weightHint: 'Помірна вага з паузою' },
          { id: 'single_arm_row', sets: 3, reps: '10–12 на руку', rest: 60, tempo: '2-1-2-0', weightHint: 'Контроль корпуса' },
          { id: 'dumbbell_ohp', sets: 3, reps: '8–12', rest: 90, tempo: '2-0-1-0', weightHint: 'Робоча вага (за 1 гантель)' },
          { id: 'face_pull', sets: 3, reps: '12–15', rest: 60, tempo: '2-1-2-0', weightHint: 'Легка вага — без ривків' },
          { id: 'lateral_raise', sets: 3, reps: '12–15', rest: 60, tempo: '2-1-2-0', weightHint: 'Легкі гантелі' },
          { id: 'dead_bug', sets: isPeak ? 3 : 2, reps: '8–10 на сторону', rest: 45, tempo: '3-1-2-0', weightHint: 'Власна вага' }
        ];
      }
      if (code === 'B') {
        return [
          { id: 'leg_press', sets: sets34, reps: '10–12', rest: 105, tempo: '2-1-1-0', weightHint: 'Комфортна вага тренажера' },
          { id: 'dumbbell_rdl', sets: sets34, reps: '10–12', rest: 105, tempo: '3-1-1-0', weightHint: 'Робоча вага (за 1 гантель)' },
          { id: 'reverse_lunge', sets: 3, reps: '10–12 на ногу', rest: 90, tempo: '2-1-1-0', weightHint: 'Власна вага або легкі гантелі' },
          { id: 'leg_curl', sets: 3, reps: '10–12', rest: 75, tempo: '2-1-2-0', weightHint: 'Фактична робоча вага' },
          { id: 'pallof_press', sets: 3, reps: '10–12 на сторону', rest: 45, tempo: '2-2-2-0', weightHint: 'Легка вага стеку' },
          { id: 'side_plank', sets: 2, reps: '25–40 с на сторону', rest: 45, tempo: 'статика', weightHint: 'Власна вага' }
        ];
      }
      return [
        { id: 'dumbbell_bench_press', sets: sets34, reps: '8–12', rest: 90, tempo: '2-1-1-0', weightHint: 'Робоча вага (за 1 гантель)' },
        { id: 'pushup', sets: 3, reps: '8–12', rest: 75, tempo: '2-0-1-0', weightHint: 'Власна вага або від лавки' },
        { id: 'gravitron_pullup', sets: 3, reps: '8–12', rest: 90, tempo: '2-1-2-0', weightHint: 'Допоміжна вага (менше = важче)' },
        { id: 'inverted_row', sets: 3, reps: '10–15', rest: 75, tempo: '2-1-2-0', weightHint: 'Власна вага' },
        { id: 'tricep_pushdown', sets: 3, reps: '12–15', rest: 60, tempo: '2-1-2-0', weightHint: 'Комфортна вага стеку' },
        { id: 'bicep_curl', sets: 3, reps: '10–12 на руку', rest: 60, tempo: '2-1-2-0', weightHint: 'Робоча вага (за 1 гантель)' },
        { id: 'bird_dog', sets: 2, reps: '8–10 на сторону', rest: 45, tempo: '2-2-2-0', weightHint: 'Власна вага' }
      ];
    }

    // balanced_fullbody
    if (code === 'A') {
      return [
        { id: 'leg_press', sets: sets34, reps: '10–12', rest: 105, tempo: '2-1-1-0', weightHint: 'Комфортна вага тренажера' },
        { id: 'dumbbell_rdl', sets: sets34, reps: '10–12', rest: 105, tempo: '3-1-1-0', weightHint: 'Робоча вага (за 1 гантель)' },
        { id: 'reverse_lunge', sets: 3, reps: '10–12 на ногу', rest: 90, tempo: '2-1-1-0', weightHint: 'Власна вага або гантелі' },
        { id: 'leg_curl', sets: 3, reps: '10–12', rest: 75, tempo: '2-1-2-0', weightHint: 'Фактична робоча вага' },
        { id: 'pallof_press', sets: 3, reps: '10–12 на сторону', rest: 45, tempo: '2-2-2-0', weightHint: 'Легка вага стеку' },
        { id: 'bird_dog', sets: 2, reps: '8–10 на сторону', rest: 45, tempo: '2-2-2-0', weightHint: 'Власна вага' }
      ];
    }
    if (code === 'B') {
      return [
        { id: 'lat_pulldown', sets: sets34, reps: '10–12', rest: 90, tempo: '2-1-2-0', weightHint: 'Комфортна робоча вага' },
        { id: 'seated_row', sets: 3, reps: '10–12', rest: 90, tempo: '2-1-2-0', weightHint: 'Помірна вага з паузою' },
        { id: 'dumbbell_bench_press', sets: 3, reps: '10–12', rest: 75, tempo: '2-1-1-0', weightHint: 'Робоча вага (за 1 гантель)' },
        { id: 'dumbbell_ohp', sets: 3, reps: '10–12', rest: 75, tempo: '2-0-1-0', weightHint: 'Робоча вага (за 1 гантель)' },
        { id: 'face_pull', sets: 3, reps: '12–15', rest: 60, tempo: '2-1-2-0', weightHint: 'Легка вага' },
        { id: 'tricep_pushdown', sets: 3, reps: '12–15', rest: 60, tempo: '2-1-2-0', weightHint: 'Комфортна вага стеку' },
        { id: 'bicep_curl', sets: 3, reps: '10–12 на руку', rest: 60, tempo: '2-1-2-0', weightHint: 'Робоча вага (за 1 гантель)' }
      ];
    }
    return [
      { id: 'bulgarian_split_squat', sets: 3, reps: '8–10 на ногу', rest: 90, tempo: '3-1-1-0', weightHint: 'Власна вага або легкі гантелі' },
      { id: 'dumbbell_rdl', sets: 3, reps: '10–12', rest: 90, tempo: '3-1-1-0', weightHint: 'Робоча вага (за 1 гантель)' },
      { id: 'inverted_row', sets: 3, reps: '10–15', rest: 75, tempo: '2-1-2-0', weightHint: 'Власна вага' },
      { id: 'pushup', sets: 3, reps: '8–12', rest: 75, tempo: '2-0-1-0', weightHint: 'Власна вага або від лавки' },
      { id: 'lateral_raise', sets: 3, reps: '12–15', rest: 60, tempo: '2-1-2-0', weightHint: 'Легкі гантелі' },
      { id: 'side_plank', sets: 2, reps: '25–40 с на сторону', rest: 45, tempo: 'статика', weightHint: 'Власна вага' },
      { id: 'dead_bug', sets: isPeak ? 3 : 2, reps: '8–10 на сторону', rest: 45, tempo: '3-1-2-0', weightHint: 'Власна вага' }
    ];
  }

  function buildProgramForMode(mode) {
    const modeTemplates = TEMPLATES[mode] || TEMPLATES.glute_focus;
    const workouts = [];
    let num = 1;
    const order = ['A', 'B', 'C'];
    const dayLabels = ['День 1 (орієнтир: Пн)', 'День 2 (орієнтир: Ср)', 'День 3 (орієнтир: Пт)'];

    for (let week = 1; week <= 8; week++) {
      const phase = getPhase(week);
      order.forEach((code, idx) => {
        const tpl = modeTemplates[code];
        workouts.push({
          id: `w${week}_${code}`,
          number: num++,
          week,
          dayIndex: idx,
          defaultWeekdayLabel: dayLabels[idx],
          dayCode: code,
          mode,
          title: tpl.title,
          shortTitle: tpl.shortTitle,
          phaseName: phase.name,
          rir: phase.rir,
          goal: tpl.goal,
          duration: tpl.duration,
          progressionTip: phase.progressionTip,
          warmup: tpl.warmup,
          cooldown: tpl.cooldown,
          recovery: tpl.recovery,
          exercises: makeExercisesForMode(mode, code, week)
        });
      });
    }
    return workouts;
  }

  const WORKOUTS = buildProgramForMode('glute_focus');
  let activeMode = 'glute_focus';

  function rebuildForProfile(profile) {
    const newMode = detectProgramMode(profile);
    activeMode = newMode;
    const fresh = buildProgramForMode(newMode);
    WORKOUTS.splice(0, WORKOUTS.length, ...fresh);
    return newMode;
  }

  const RIR_GUIDE = {
    title: 'Що таке RIR (повторення у запасі)?',
    summary: 'Не потрібно працювати до повної м’язової відмови у кожному підході. RIR показує, скільки ще чистих повторень можна виконати без втрати техніки.',
    levels: [
      { code: '3 RIR', desc: 'Комфортно, ще точно залишилося 3 якісних повторення. Ідеально для 1–2 тижня та освоєння техніки.' },
      { code: '2 RIR', desc: 'Помірна робота, останні повторення повільніші, але техніка ідеальна. Золотий стандарт для більшості тижнів.' },
      { code: '1 RIR', desc: 'Відчутно важко, у запасі буквально 1 чисте повторення. Доречно у 5–7 тижнях на ізоляціях.' },
      { code: '0 RIR', desc: 'Повна відмова. У цій програмі НЕ призначається за замовчуванням, щоб берегти спину, коліна та відновлення.' }
    ]
  };

  const DIARY_ANALYSIS = [
    { item: 'Румунська тяга з гантелями (5–7 кг)', status: 'Залишено', color: 'success', note: 'Чудова базова вправа для сідниць і задньої поверхні стегна. Уточнено нейтральне положення хребта та дистанцію гантелей до ніг.' },
    { item: 'Сідничний місток', status: 'Розширено до Hip Thrust', color: 'rose', note: 'Додано Hip Thrust як основний драйвер об’єму сідниць; місток залишено для розминки та альтернативи.' },
    { item: 'Розведення ніг у тренажері (35–40 кг)', status: 'Залишено', color: 'success', note: 'Чудово підходить для верхньої частини сідниць. Додано контрольну паузу 1 с та варіант у кросовері.' },
    { item: 'Згинання ніг у тренажері (~15 кг)', status: 'Залишено', color: 'success', note: 'Важливо для балансу задньої поверхні стегна й здоров’я колін. Точну модель тренажера обирай у залі.' },
    { item: 'Випади з ходьбою (5 кг × 40 кроків)', status: 'Замінено', color: 'warning', note: 'Замінено на болгарські спліт-присідання та контрольовані зворотні випади — стабільніше й м’якше для колін.' },
    { item: 'Присідання зі штангою (15 кг) та жим ногами (~20 кг)', status: 'У бібліотеці', color: 'beige', note: 'Доступні у бібліотеці й автоматично включаються в програму, коли сідниці не є єдиним пріоритетом.' },
    { item: 'Присідання на підвищенні (12 кг)', status: 'Неоднозначний запис', color: 'warning', note: 'Точний варіант руху з рукописного запису невідомий, тому не внесено автоматично в основу.' },
    { item: 'Тяга верхнього блока, горизонтальна тяга, гравітрон', status: 'Залишено', color: 'success', note: 'Відмінна база для постави. У гравітроні чітко позначено: чим менше допоміжне число, тим важче вправа.' },
    { item: 'Жим або зведення над головою (4 кг)', status: 'Уточнено', color: 'warning', note: 'Точний варіант руху був неоднозначний — закріплено безпечний жим гантелей у площині лопатки.' },
    { item: 'Скручування з вагою до 10 кг та на похилій лавці', status: 'Замінено', color: 'warning', note: 'Замінено на Dead Bug, Bird Dog і Pallof Press для глибокої стабілізації кора без зайвого тиску на поперек.' },
    { item: 'Литкові м’язи, стрибки, степер із нахилом', status: 'Виключено', color: 'beige', note: 'Без окремих вправ на литки та інтенсивних стрибків.' }
  ];

  const NUTRITION_NOTE = {
    title: 'Рекомпозиція без агресивного дефіциту',
    body: 'Для комфортного покращення композиції тіла не потрібні жорсткі дієти: фокус на достатньому білку (~1,6–2 г/кг орієнтовно), збалансованому харчуванні з клітковиною, щоденних кроках і стабільному силовому прогресі.'
  };

  window.MyBodyProgram = {
    PHASES,
    WORKOUTS,
    RIR_GUIDE,
    DIARY_ANALYSIS,
    NUTRITION_NOTE,
    getPhase,
    detectProgramMode,
    rebuildForProfile,
    getActiveMode: () => activeMode,
    getWorkoutById: (id) => WORKOUTS.find((w) => w.id === id) || WORKOUTS[0],
    getWorkoutByNumber: (num) => WORKOUTS.find((w) => w.number === Number(num)) || WORKOUTS[0]
  };
})();
