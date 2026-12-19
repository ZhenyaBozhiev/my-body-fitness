/* ==========================================================================
   My Body — Anatomical Muscle Map (Front & Back SVG Silhouette)
   Primary: saturated pink | Secondary: light pink | Other: neutral gray
   ========================================================================== */

(function () {
  const MUSCLE_NAMES_UK = {
    glute_max: 'Великий сідничний м’яз',
    glute_med: 'Середній та малий сідничні м’язи',
    hamstrings: 'Задня поверхня стегна',
    quads: 'Передня поверхня стегна (квадрицепс)',
    adductors: 'Привідні м’язи стегна',
    calves: 'Литкові м’язи',
    core: 'Глибокі м’язи кора / прес',
    obliques: 'Косі м’язи живота',
    lower_back: 'Розгиначі спини (поперек)',
    lats: 'Найширші м’язи спини',
    upper_back: 'Середина спини (трапеція / ромбоподібні)',
    rear_delts: 'Задні дельти',
    shoulders: 'Плечі (передні / середні дельти)',
    chest: 'Грудні м’язи',
    biceps: 'Біцепс',
    triceps: 'Трицепс',
    forearms: 'Передпліччя',
    hip_flexors: 'Згиначі стегна'
  };

  function muscleFill(id, primary, secondary) {
    if (primary.includes(id)) return 'var(--muscle-primary)';
    if (secondary.includes(id)) return 'var(--muscle-secondary)';
    return 'var(--muscle-neutral)';
  }

  function renderAnatomyMap(primary = [], secondary = []) {
    const f = (id) => muscleFill(id, primary, secondary);

    const frontSvg = `
      <svg viewBox="0 0 140 270" width="128" height="240" aria-label="Анатомічна схема тіла спереду">
        <!-- Head & Neck -->
        <ellipse cx="70" cy="24" rx="13" ry="16" fill="var(--muscle-neutral)" stroke="var(--body-outline)" stroke-width="1.3"/>
        <rect x="64" y="38" width="12" height="12" rx="4" fill="var(--muscle-neutral)" stroke="var(--body-outline)" stroke-width="1"/>
        <!-- Shoulders -->
        <ellipse cx="44" cy="60" rx="10" ry="8" transform="rotate(-18 44 60)" fill="${f('shoulders')}" stroke="var(--body-outline)" stroke-width="1"/>
        <ellipse cx="96" cy="60" rx="10" ry="8" transform="rotate(18 96 60)" fill="${f('shoulders')}" stroke="var(--body-outline)" stroke-width="1"/>
        <!-- Chest -->
        <path d="M51 54 Q70 50 89 54 L87 78 Q70 84 53 78 Z" fill="${f('chest')}" stroke="var(--body-outline)" stroke-width="1"/>
        <!-- Arms: Biceps -->
        <path d="M37 68 Q30 85 28 102 L38 104 Q43 87 48 70 Z" fill="${f('biceps')}" stroke="var(--body-outline)" stroke-width="1"/>
        <path d="M103 68 Q110 85 112 102 L102 104 Q97 87 92 70 Z" fill="${f('biceps')}" stroke="var(--body-outline)" stroke-width="1"/>
        <!-- Forearms -->
        <path d="M27 104 Q21 124 19 140 L27 141 Q32 125 38 106 Z" fill="${f('forearms')}" stroke="var(--body-outline)" stroke-width="1"/>
        <path d="M113 104 Q119 124 121 140 L113 141 Q108 125 102 106 Z" fill="${f('forearms')}" stroke="var(--body-outline)" stroke-width="1"/>
        <!-- Hands -->
        <ellipse cx="22" cy="147" rx="4.5" ry="7" fill="var(--muscle-neutral)" stroke="var(--body-outline)" stroke-width="0.9"/>
        <ellipse cx="118" cy="147" rx="4.5" ry="7" fill="var(--muscle-neutral)" stroke="var(--body-outline)" stroke-width="0.9"/>
        <!-- Core / Abs -->
        <path d="M57 80 Q70 83 83 80 L81 122 Q70 127 59 122 Z" fill="${f('core')}" stroke="var(--body-outline)" stroke-width="1"/>
        <!-- Core segments subtle lines -->
        <line x1="70" y1="84" x2="70" y2="120" stroke="var(--body-outline)" stroke-width="0.7" opacity="0.5"/>
        <line x1="60" y1="95" x2="80" y2="95" stroke="var(--body-outline)" stroke-width="0.7" opacity="0.45"/>
        <line x1="60" y1="108" x2="80" y2="108" stroke="var(--body-outline)" stroke-width="0.7" opacity="0.45"/>
        <!-- Obliques -->
        <path d="M53 79 L58 81 L59 122 L49 116 Q50 96 53 79 Z" fill="${f('obliques')}" stroke="var(--body-outline)" stroke-width="0.9"/>
        <path d="M87 79 L82 81 L81 122 L91 116 Q90 96 87 79 Z" fill="${f('obliques')}" stroke="var(--body-outline)" stroke-width="0.9"/>
        <!-- Outer Hip / Glute Med peek -->
        <path d="M49 117 Q41 130 42 146 L52 144 L58 124 Z" fill="${f('glute_med')}" stroke="var(--body-outline)" stroke-width="0.9"/>
        <path d="M91 117 Q99 130 98 146 L88 144 L82 124 Z" fill="${f('glute_med')}" stroke="var(--body-outline)" stroke-width="0.9"/>
        <!-- Hip flexors / pelvis center -->
        <path d="M59 122 Q70 127 81 122 L77 140 L70 146 L63 140 Z" fill="${f('hip_flexors')}" stroke="var(--body-outline)" stroke-width="0.9"/>
        <!-- Adductors -->
        <path d="M62 141 L70 146 L68 188 L59 182 Z" fill="${f('adductors')}" stroke="var(--body-outline)" stroke-width="0.9"/>
        <path d="M78 141 L70 146 L72 188 L81 182 Z" fill="${f('adductors')}" stroke="var(--body-outline)" stroke-width="0.9"/>
        <!-- Quads -->
        <path d="M43 145 Q41 168 47 195 L59 194 L62 141 Z" fill="${f('quads')}" stroke="var(--body-outline)" stroke-width="1"/>
        <path d="M97 145 Q99 168 93 195 L81 194 L78 141 Z" fill="${f('quads')}" stroke="var(--body-outline)" stroke-width="1"/>
        <!-- Knees -->
        <ellipse cx="53" cy="200" rx="6.5" ry="5.5" fill="var(--muscle-neutral)" stroke="var(--body-outline)" stroke-width="0.9"/>
        <ellipse cx="87" cy="200" rx="6.5" ry="5.5" fill="var(--muscle-neutral)" stroke="var(--body-outline)" stroke-width="0.9"/>
        <!-- Calves / Lower legs -->
        <path d="M47 205 Q43 224 48 248 L56 248 Q58 224 58 205 Z" fill="${f('calves')}" stroke="var(--body-outline)" stroke-width="1"/>
        <path d="M93 205 Q97 224 92 248 L84 248 Q82 224 82 205 Z" fill="${f('calves')}" stroke="var(--body-outline)" stroke-width="1"/>
        <!-- Feet -->
        <ellipse cx="50" cy="254" rx="7" ry="4.5" fill="var(--muscle-neutral)" stroke="var(--body-outline)" stroke-width="0.9"/>
        <ellipse cx="90" cy="254" rx="7" ry="4.5" fill="var(--muscle-neutral)" stroke="var(--body-outline)" stroke-width="0.9"/>
      </svg>
    `;

    const backSvg = `
      <svg viewBox="0 0 140 270" width="128" height="240" aria-label="Анатомічна схема тіла ззаду">
        <!-- Head & Neck -->
        <ellipse cx="70" cy="24" rx="13" ry="16" fill="var(--muscle-neutral)" stroke="var(--body-outline)" stroke-width="1.3"/>
        <rect x="64" y="38" width="12" height="12" rx="4" fill="var(--muscle-neutral)" stroke="var(--body-outline)" stroke-width="1"/>
        <!-- Upper Back / Traps & Rhomboids -->
        <path d="M52 50 L70 46 L88 50 L82 88 L70 96 L58 88 Z" fill="${f('upper_back')}" stroke="var(--body-outline)" stroke-width="1"/>
        <!-- Rear Delts -->
        <ellipse cx="44" cy="60" rx="10" ry="8" transform="rotate(-18 44 60)" fill="${f('rear_delts')}" stroke="var(--body-outline)" stroke-width="1"/>
        <ellipse cx="96" cy="60" rx="10" ry="8" transform="rotate(18 96 60)" fill="${f('rear_delts')}" stroke="var(--body-outline)" stroke-width="1"/>
        <!-- Lats -->
        <path d="M50 65 L59 86 L61 112 L50 100 Q47 82 50 65 Z" fill="${f('lats')}" stroke="var(--body-outline)" stroke-width="1"/>
        <path d="M90 65 L81 86 L79 112 L90 100 Q93 82 90 65 Z" fill="${f('lats')}" stroke="var(--body-outline)" stroke-width="1"/>
        <!-- Lower Back -->
        <path d="M59 90 L70 96 L81 90 L82 120 L70 124 L58 120 Z" fill="${f('lower_back')}" stroke="var(--body-outline)" stroke-width="1"/>
        <!-- Arms: Triceps -->
        <path d="M37 68 Q30 85 28 102 L38 104 Q43 87 48 70 Z" fill="${f('triceps')}" stroke="var(--body-outline)" stroke-width="1"/>
        <path d="M103 68 Q110 85 112 102 L102 104 Q97 87 92 70 Z" fill="${f('triceps')}" stroke="var(--body-outline)" stroke-width="1"/>
        <!-- Forearms -->
        <path d="M27 104 Q21 124 19 140 L27 141 Q32 125 38 106 Z" fill="${f('forearms')}" stroke="var(--body-outline)" stroke-width="1"/>
        <path d="M113 104 Q119 124 121 140 L113 141 Q108 125 102 106 Z" fill="${f('forearms')}" stroke="var(--body-outline)" stroke-width="1"/>
        <!-- Hands -->
        <ellipse cx="22" cy="147" rx="4.5" ry="7" fill="var(--muscle-neutral)" stroke="var(--body-outline)" stroke-width="0.9"/>
        <ellipse cx="118" cy="147" rx="4.5" ry="7" fill="var(--muscle-neutral)" stroke="var(--body-outline)" stroke-width="0.9"/>
        <!-- Glute Medius (upper outer glute) -->
        <path d="M47 118 Q58 116 64 124 L45 135 Q43 125 47 118 Z" fill="${f('glute_med')}" stroke="var(--body-outline)" stroke-width="1"/>
        <path d="M93 118 Q82 116 76 124 L95 135 Q97 125 93 118 Z" fill="${f('glute_med')}" stroke="var(--body-outline)" stroke-width="1"/>
        <!-- Glute Maximus -->
        <path d="M44 132 Q56 124 70 132 L70 156 Q53 162 43 150 Q41 141 44 132 Z" fill="${f('glute_max')}" stroke="var(--body-outline)" stroke-width="1.1"/>
        <path d="M96 132 Q84 124 70 132 L70 156 Q87 162 97 150 Q99 141 96 132 Z" fill="${f('glute_max')}" stroke="var(--body-outline)" stroke-width="1.1"/>
        <!-- Hamstrings -->
        <path d="M44 152 Q54 160 66 157 L64 195 L48 195 Q42 175 44 152 Z" fill="${f('hamstrings')}" stroke="var(--body-outline)" stroke-width="1"/>
        <path d="M96 152 Q86 160 74 157 L76 195 L92 195 Q98 175 96 152 Z" fill="${f('hamstrings')}" stroke="var(--body-outline)" stroke-width="1"/>
        <!-- Knee back -->
        <ellipse cx="55" cy="200" rx="6.5" ry="5" fill="var(--muscle-neutral)" stroke="var(--body-outline)" stroke-width="0.9"/>
        <ellipse cx="85" cy="200" rx="6.5" ry="5" fill="var(--muscle-neutral)" stroke="var(--body-outline)" stroke-width="0.9"/>
        <!-- Calves -->
        <path d="M47 205 Q42 224 48 248 L56 248 Q60 225 59 205 Z" fill="${f('calves')}" stroke="var(--body-outline)" stroke-width="1"/>
        <path d="M93 205 Q98 224 92 248 L84 248 Q80 225 81 205 Z" fill="${f('calves')}" stroke="var(--body-outline)" stroke-width="1"/>
        <!-- Feet -->
        <ellipse cx="50" cy="254" rx="7" ry="4.5" fill="var(--muscle-neutral)" stroke="var(--body-outline)" stroke-width="0.9"/>
        <ellipse cx="90" cy="254" rx="7" ry="4.5" fill="var(--muscle-neutral)" stroke="var(--body-outline)" stroke-width="0.9"/>
      </svg>
    `;

    const primaryLabels = primary.map((m) => MUSCLE_NAMES_UK[m] || m);
    const secondaryLabels = secondary.map((m) => MUSCLE_NAMES_UK[m] || m);

    return `
      <div class="anatomy-card">
        <div class="row-between mb-8">
          <div class="fw-700 text-sm">Анатомічна схема м’язів</div>
          <div class="text-xs faint">Спереду / Ззаду</div>
        </div>
        <div class="anatomy-views">
          <div>
            ${frontSvg}
            <div class="anatomy-view-label">Спереду</div>
          </div>
          <div>
            ${backSvg}
            <div class="anatomy-view-label">Ззаду</div>
          </div>
        </div>
        <div class="anatomy-legend">
          <div><span class="anatomy-swatch" style="background: var(--muscle-primary)"></span><strong>Основні:</strong> ${primaryLabels.join(', ') || '—'}</div>
          ${secondaryLabels.length ? `<div><span class="anatomy-swatch" style="background: var(--muscle-secondary)"></span><strong>Допоміжні:</strong> ${secondaryLabels.join(', ')}</div>` : ''}
          <div><span class="anatomy-swatch" style="background: var(--muscle-neutral)"></span>Інші м’язи</div>
        </div>
      </div>
    `;
  }

  window.MyBodyAnatomy = {
    MUSCLE_NAMES_UK,
    renderAnatomyMap
  };
})();
