/* ==========================================================================
   My Body — Local Vector Exercise Illustrations (Start & End + Arrows)
   Honest, offline-ready biomechanical SVG figures in Soft Minimalist style.
   ========================================================================== */

(function () {
  const C = {
    body: '#302C2E',
    accent: '#C98298',
    deep: '#733D51',
    prop: '#B8ACA4',
    propLight: '#E5DDD6',
    arrow: '#D45881',
    floor: '#DED4CC'
  };

  function figHead(x, y, r = 6.5) {
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.deep}"/>`;
  }

  function limb(x1, y1, x2, y2, w = 5.5, color = C.body) {
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
  }

  function arrow(x1, y1, x2, y2) {
    const id = 'arr' + Math.abs(Math.round(x1 * 3 + y1 * 7 + x2 * 11 + y2 * 13));
    return `
      <defs>
        <marker id="${id}" markerWidth="6" markerHeight="6" refX="4.5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="${C.arrow}"/>
        </marker>
      </defs>
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${C.arrow}" stroke-width="2" stroke-dasharray="3 2" marker-end="url(#${id})"/>
    `;
  }

  function floor(y = 104) {
    return `<line x1="8" y1="${y}" x2="132" y2="${y}" stroke="${C.floor}" stroke-width="2" stroke-linecap="round"/>`;
  }

  const SCENES = {
    hip_thrust: {
      start: () => `
        ${floor(104)}
        <rect x="14" y="66" width="32" height="38" rx="4" fill="${C.propLight}" stroke="${C.prop}" stroke-width="1.5"/>
        ${limb(96, 102, 96, 70, 5.5)}
        ${limb(96, 70, 68, 86, 6.5, C.accent)}
        ${limb(68, 86, 42, 66, 7)}
        ${limb(42, 66, 62, 76, 4.5)}
        ${figHead(34, 58)}
        <circle cx="68" cy="83" r="6" fill="${C.prop}" stroke="${C.deep}" stroke-width="1.5"/>
        ${arrow(68, 72, 68, 54)}
      `,
      end: () => `
        ${floor(104)}
        <rect x="14" y="66" width="32" height="38" rx="4" fill="${C.propLight}" stroke="${C.prop}" stroke-width="1.5"/>
        ${limb(96, 102, 96, 66, 5.5)}
        ${limb(96, 66, 68, 66, 6.5, C.accent)}
        ${limb(68, 66, 40, 65, 7)}
        ${limb(40, 65, 62, 63, 4.5)}
        ${figHead(32, 60)}
        <circle cx="68" cy="60" r="6" fill="${C.prop}" stroke="${C.deep}" stroke-width="1.5"/>
        ${arrow(68, 44, 68, 58)}
      `
    },
    glute_bridge: {
      start: () => `
        ${floor(102)}
        ${limb(100, 100, 86, 74, 5.5)}
        ${limb(86, 74, 62, 96, 6.5, C.accent)}
        ${limb(62, 96, 30, 96, 7)}
        ${limb(32, 96, 56, 98, 4.5)}
        ${figHead(21, 93)}
        ${arrow(62, 86, 62, 66)}
      `,
      end: () => `
        ${floor(102)}
        ${limb(100, 100, 90, 70, 5.5)}
        ${limb(90, 70, 62, 74, 6.5, C.accent)}
        ${limb(62, 74, 30, 96, 7)}
        ${limb(34, 96, 64, 99, 4.5)}
        ${figHead(21, 93)}
        ${arrow(62, 56, 62, 70)}
      `
    },
    rdl: {
      start: () => `
        ${floor(104)}
        ${limb(68, 102, 70, 78, 5.5)}
        ${limb(70, 78, 66, 56, 6.5, C.accent)}
        ${limb(66, 56, 66, 30, 7)}
        ${limb(66, 34, 70, 60, 4.5)}
        <rect x="65" y="61" width="10" height="5" rx="2" fill="${C.deep}"/>
        ${figHead(66, 20)}
        ${arrow(78, 34, 94, 52)}
      `,
      end: () => `
        ${floor(104)}
        ${limb(64, 102, 62, 78, 5.5)}
        ${limb(62, 78, 50, 56, 6.5, C.accent)}
        ${limb(50, 56, 84, 48, 7)}
        ${limb(80, 50, 74, 78, 4.5)}
        <rect x="69" y="79" width="10" height="5" rx="2" fill="${C.deep}"/>
        ${figHead(92, 46)}
        ${arrow(54, 46, 38, 44)}
      `
    },
    split_squat: {
      start: () => `
        ${floor(104)}
        <rect x="16" y="74" width="24" height="30" rx="4" fill="${C.propLight}" stroke="${C.prop}" stroke-width="1.5"/>
        ${limb(84, 102, 84, 78, 5.5)}
        ${limb(84, 78, 64, 56, 6.5, C.accent)}
        ${limb(64, 56, 48, 68, 5.5)}
        ${limb(48, 68, 30, 74, 5)}
        ${limb(64, 56, 68, 30, 7)}
        ${limb(68, 34, 68, 60, 4.5)}
        <rect x="63" y="61" width="9" height="5" rx="2" fill="${C.deep}"/>
        ${figHead(68, 20)}
        ${arrow(88, 38, 88, 60)}
      `,
      end: () => `
        ${floor(104)}
        <rect x="16" y="74" width="24" height="30" rx="4" fill="${C.propLight}" stroke="${C.prop}" stroke-width="1.5"/>
        ${limb(84, 102, 88, 78, 5.5)}
        ${limb(88, 78, 60, 74, 6.5, C.accent)}
        ${limb(60, 74, 48, 96, 5.5)}
        ${limb(48, 96, 30, 74, 5)}
        ${limb(60, 74, 72, 48, 7)}
        ${limb(72, 52, 72, 76, 4.5)}
        <rect x="67" y="77" width="9" height="5" rx="2" fill="${C.deep}"/>
        ${figHead(75, 38)}
        ${arrow(94, 68, 94, 44)}
      `
    },
    reverse_lunge: {
      start: () => `
        ${floor(104)}
        ${limb(74, 102, 74, 78, 5.5)}
        ${limb(74, 78, 72, 54, 6.5, C.accent)}
        ${limb(72, 54, 72, 29, 7)}
        ${limb(72, 33, 72, 58, 4.5)}
        <rect x="67" y="58" width="9" height="5" rx="2" fill="${C.deep}"/>
        ${figHead(72, 19)}
        ${arrow(64, 88, 42, 92)}
      `,
      end: () => `
        ${floor(104)}
        ${limb(86, 102, 86, 78, 5.5)}
        ${limb(86, 78, 60, 74, 6.5, C.accent)}
        ${limb(60, 74, 50, 97, 5.5)}
        ${limb(50, 97, 30, 98, 5)}
        ${limb(60, 74, 72, 48, 7)}
        ${limb(72, 52, 74, 76, 4.5)}
        <rect x="69" y="77" width="9" height="5" rx="2" fill="${C.deep}"/>
        ${figHead(75, 38)}
        ${arrow(60, 56, 60, 40)}
      `
    },
    kickback: {
      start: () => `
        ${floor(104)}
        <rect x="98" y="16" width="8" height="88" rx="3" fill="${C.prop}"/>
        <line x1="98" y1="96" x2="70" y2="98" stroke="${C.accent}" stroke-width="1.5" stroke-dasharray="2 2"/>
        ${limb(74, 102, 74, 56, 5.5)}
        ${limb(74, 56, 84, 34, 6.5)}
        ${limb(84, 36, 98, 42, 4.5)}
        ${limb(74, 56, 66, 98, 6, C.accent)}
        ${figHead(88, 24)}
        ${arrow(60, 92, 36, 80)}
      `,
      end: () => `
        ${floor(104)}
        <rect x="98" y="16" width="8" height="88" rx="3" fill="${C.prop}"/>
        <line x1="98" y1="96" x2="36" y2="78" stroke="${C.accent}" stroke-width="1.5" stroke-dasharray="2 2"/>
        ${limb(74, 102, 74, 56, 5.5)}
        ${limb(74, 56, 86, 34, 6.5)}
        ${limb(86, 36, 98, 42, 4.5)}
        ${limb(74, 56, 34, 76, 6, C.accent)}
        ${figHead(90, 24)}
        ${arrow(38, 72, 60, 86)}
      `
    },
    abduction_machine: {
      start: () => `
        ${floor(104)}
        <rect x="42" y="64" width="56" height="8" rx="3" fill="${C.prop}"/>
        ${figHead(70, 24)}
        ${limb(70, 32, 70, 62, 10)}
        ${limb(64, 64, 62, 92, 6.5, C.accent)}
        ${limb(76, 64, 78, 92, 6.5, C.accent)}
        ${arrow(58, 78, 36, 78)}
        ${arrow(82, 78, 104, 78)}
      `,
      end: () => `
        ${floor(104)}
        <rect x="42" y="64" width="56" height="8" rx="3" fill="${C.prop}"/>
        ${figHead(70, 24)}
        ${limb(70, 32, 70, 62, 10)}
        ${limb(64, 64, 42, 90, 6.5, C.accent)}
        ${limb(76, 64, 98, 90, 6.5, C.accent)}
        ${arrow(40, 78, 56, 78)}
        ${arrow(100, 78, 84, 78)}
      `
    },
    cable_abduction: {
      start: () => `
        ${floor(104)}
        <rect x="26" y="16" width="8" height="88" rx="3" fill="${C.prop}"/>
        ${figHead(68, 22)}
        ${limb(68, 30, 68, 58, 7.5)}
        ${limb(64, 34, 34, 42, 4.5)}
        ${limb(66, 58, 66, 100, 5.5)}
        ${limb(72, 58, 74, 98, 6, C.accent)}
        <line x1="34" y1="96" x2="74" y2="96" stroke="${C.accent}" stroke-width="1.5" stroke-dasharray="2 2"/>
        ${arrow(80, 90, 104, 76)}
      `,
      end: () => `
        ${floor(104)}
        <rect x="26" y="16" width="8" height="88" rx="3" fill="${C.prop}"/>
        ${figHead(68, 22)}
        ${limb(68, 30, 68, 58, 7.5)}
        ${limb(64, 34, 34, 42, 4.5)}
        ${limb(66, 58, 66, 100, 5.5)}
        ${limb(72, 58, 104, 78, 6, C.accent)}
        <line x1="34" y1="96" x2="104" y2="78" stroke="${C.accent}" stroke-width="1.5" stroke-dasharray="2 2"/>
        ${arrow(100, 72, 82, 84)}
      `
    },
    back_ext_45: {
      start: () => `
        ${floor(104)}
        <line x1="34" y1="102" x2="76" y2="56" stroke="${C.prop}" stroke-width="4" stroke-linecap="round"/>
        <rect x="52" y="58" width="16" height="8" rx="3" fill="${C.deep}"/>
        ${limb(38, 96, 62, 62, 6)}
        ${limb(62, 62, 82, 86, 7, C.accent)}
        ${figHead(89, 92)}
        ${arrow(88, 78, 100, 54)}
      `,
      end: () => `
        ${floor(104)}
        <line x1="34" y1="102" x2="76" y2="56" stroke="${C.prop}" stroke-width="4" stroke-linecap="round"/>
        <rect x="52" y="58" width="16" height="8" rx="3" fill="${C.deep}"/>
        ${limb(38, 96, 62, 62, 6)}
        ${limb(62, 62, 88, 42, 7, C.accent)}
        ${figHead(96, 36)}
        ${arrow(94, 52, 86, 72)}
      `
    },
    leg_curl: {
      start: () => `
        ${floor(104)}
        <rect x="26" y="64" width="66" height="8" rx="3" fill="${C.prop}"/>
        ${limb(36, 56, 66, 56, 7)}
        ${figHead(28, 52)}
        ${limb(66, 56, 102, 58, 6.5, C.accent)}
        <circle cx="102" cy="64" r="5" fill="${C.deep}"/>
        ${arrow(102, 50, 82, 34)}
      `,
      end: () => `
        ${floor(104)}
        <rect x="26" y="64" width="66" height="8" rx="3" fill="${C.prop}"/>
        ${limb(36, 56, 66, 56, 7)}
        ${figHead(28, 52)}
        ${limb(66, 56, 94, 56, 6.5, C.accent)}
        ${limb(94, 56, 72, 32, 5.5, C.accent)}
        <circle cx="72" cy="30" r="5" fill="${C.deep}"/>
        ${arrow(78, 30, 96, 46)}
      `
    },
    banded_walk: {
      start: () => `
        ${floor(104)}
        ${figHead(70, 24)}
        ${limb(70, 32, 70, 56, 8)}
        ${limb(64, 56, 56, 78, 6, C.accent)}
        ${limb(56, 78, 58, 100, 5.5)}
        ${limb(76, 56, 84, 78, 6, C.accent)}
        ${limb(84, 78, 82, 100, 5.5)}
        <line x1="56" y1="74" x2="84" y2="74" stroke="${C.arrow}" stroke-width="4" stroke-linecap="round"/>
        ${arrow(88, 92, 112, 92)}
      `,
      end: () => `
        ${floor(104)}
        ${figHead(70, 24)}
        ${limb(70, 32, 70, 56, 8)}
        ${limb(64, 56, 46, 78, 6, C.accent)}
        ${limb(46, 78, 46, 100, 5.5)}
        ${limb(76, 56, 96, 78, 6, C.accent)}
        ${limb(96, 78, 96, 100, 5.5)}
        <line x1="46" y1="74" x2="96" y2="74" stroke="${C.arrow}" stroke-width="4" stroke-linecap="round"/>
        ${arrow(98, 86, 78, 86)}
      `
    },
    leg_press: {
      start: () => `
        ${floor(104)}
        <line x1="26" y1="78" x2="62" y2="96" stroke="${C.prop}" stroke-width="5"/>
        <line x1="88" y1="26" x2="108" y2="56" stroke="${C.prop}" stroke-width="6"/>
        ${limb(38, 68, 58, 86, 7)}
        ${figHead(30, 62)}
        ${limb(58, 86, 70, 54, 6.5, C.accent)}
        ${limb(70, 54, 96, 40, 5.5)}
        ${arrow(76, 62, 92, 46)}
      `,
      end: () => `
        ${floor(104)}
        <line x1="26" y1="78" x2="62" y2="96" stroke="${C.prop}" stroke-width="5"/>
        <line x1="94" y1="20" x2="114" y2="50" stroke="${C.prop}" stroke-width="6"/>
        ${limb(38, 68, 58, 86, 7)}
        ${figHead(30, 62)}
        ${limb(58, 86, 82, 58, 6.5, C.accent)}
        ${limb(82, 58, 102, 34, 5.5)}
        ${arrow(90, 48, 72, 64)}
      `
    },
    lat_pulldown: {
      start: () => `
        ${floor(104)}
        <line x1="36" y1="16" x2="104" y2="16" stroke="${C.deep}" stroke-width="4" stroke-linecap="round"/>
        <rect x="52" y="76" width="36" height="8" rx="3" fill="${C.prop}"/>
        ${figHead(70, 44)}
        ${limb(70, 52, 70, 76, 9, C.accent)}
        ${limb(64, 52, 44, 18, 4.5)}
        ${limb(76, 52, 96, 18, 4.5)}
        ${arrow(70, 22, 70, 42)}
      `,
      end: () => `
        ${floor(104)}
        <line x1="36" y1="42" x2="104" y2="42" stroke="${C.deep}" stroke-width="4" stroke-linecap="round"/>
        <rect x="52" y="76" width="36" height="8" rx="3" fill="${C.prop}"/>
        ${figHead(70, 44)}
        ${limb(70, 52, 70, 76, 9, C.accent)}
        ${limb(64, 52, 50, 64, 4.5)}
        ${limb(50, 64, 44, 42, 4.5)}
        ${limb(76, 52, 90, 64, 4.5)}
        ${limb(90, 64, 96, 42, 4.5)}
        ${arrow(70, 38, 70, 20)}
      `
    },
    gravitron_pullup: {
      start: () => `
        ${floor(104)}
        <line x1="36" y1="16" x2="104" y2="16" stroke="${C.deep}" stroke-width="4" stroke-linecap="round"/>
        <rect x="52" y="88" width="36" height="6" rx="2" fill="${C.prop}"/>
        ${figHead(70, 40)}
        ${limb(70, 48, 70, 76, 8, C.accent)}
        ${limb(64, 48, 48, 18, 4.5)}
        ${limb(76, 48, 92, 18, 4.5)}
        ${limb(66, 76, 66, 88, 5)}
        ${limb(74, 76, 74, 88, 5)}
        ${arrow(102, 62, 102, 34)}
      `,
      end: () => `
        ${floor(104)}
        <line x1="36" y1="16" x2="104" y2="16" stroke="${C.deep}" stroke-width="4" stroke-linecap="round"/>
        <rect x="52" y="68" width="36" height="6" rx="2" fill="${C.prop}"/>
        ${figHead(70, 22)}
        ${limb(70, 30, 70, 56, 8, C.accent)}
        ${limb(64, 30, 48, 42, 4.5)}
        ${limb(48, 42, 48, 18, 4.5)}
        ${limb(76, 30, 92, 42, 4.5)}
        ${limb(92, 42, 92, 18, 4.5)}
        ${limb(66, 56, 66, 68, 5)}
        ${limb(74, 56, 74, 68, 5)}
        ${arrow(102, 34, 102, 62)}
      `
    },
    seated_row: {
      start: () => `
        ${floor(104)}
        <rect x="100" y="20" width="8" height="84" rx="3" fill="${C.prop}"/>
        <rect x="34" y="76" width="44" height="8" rx="3" fill="${C.propLight}"/>
        ${limb(50, 74, 96, 74, 5.5)}
        ${limb(50, 74, 58, 42, 7, C.accent)}
        ${limb(58, 44, 94, 52, 4.5)}
        <line x1="94" y1="52" x2="100" y2="52" stroke="${C.deep}" stroke-width="2"/>
        ${figHead(60, 32)}
        ${arrow(90, 42, 66, 42)}
      `,
      end: () => `
        ${floor(104)}
        <rect x="100" y="20" width="8" height="84" rx="3" fill="${C.prop}"/>
        <rect x="34" y="76" width="44" height="8" rx="3" fill="${C.propLight}"/>
        ${limb(50, 74, 96, 74, 5.5)}
        ${limb(50, 74, 48, 42, 7, C.accent)}
        ${limb(48, 44, 38, 58, 4.5)}
        ${limb(38, 58, 62, 58, 4.5)}
        <line x1="62" y1="58" x2="100" y2="52" stroke="${C.deep}" stroke-width="2"/>
        ${figHead(48, 31)}
        ${arrow(64, 42, 88, 42)}
      `
    },
    face_pull: {
      start: () => `
        ${floor(104)}
        <rect x="102" y="16" width="8" height="88" rx="3" fill="${C.prop}"/>
        ${limb(52, 102, 56, 62, 5.5)}
        ${limb(56, 62, 52, 34, 7, C.accent)}
        ${limb(54, 36, 94, 34, 4.5)}
        <line x1="94" y1="34" x2="102" y2="34" stroke="${C.deep}" stroke-width="2"/>
        ${figHead(52, 24)}
        ${arrow(88, 24, 64, 24)}
      `,
      end: () => `
        ${floor(104)}
        <rect x="102" y="16" width="8" height="88" rx="3" fill="${C.prop}"/>
        ${limb(52, 102, 56, 62, 5.5)}
        ${limb(56, 62, 48, 34, 7, C.accent)}
        ${limb(48, 36, 36, 30, 4.5)}
        ${limb(36, 30, 56, 22, 4.5)}
        <line x1="56" y1="22" x2="102" y2="34" stroke="${C.deep}" stroke-width="2"/>
        ${figHead(50, 24)}
        ${arrow(62, 16, 86, 20)}
      `
    },
    pushup: {
      start: () => `
        ${floor(102)}
        ${limb(26, 98, 62, 78, 6)}
        ${limb(62, 78, 94, 64, 7, C.accent)}
        ${limb(94, 66, 94, 98, 4.5)}
        ${figHead(103, 58)}
        ${arrow(84, 52, 84, 72)}
      `,
      end: () => `
        ${floor(102)}
        ${limb(26, 98, 62, 90, 6)}
        ${limb(62, 90, 94, 86, 7, C.accent)}
        ${limb(94, 86, 84, 78, 4.5)}
        ${limb(84, 78, 94, 98, 4.5)}
        ${figHead(103, 82)}
        ${arrow(84, 72, 84, 52)}
      `
    },
    inverted_row: {
      start: () => `
        ${floor(104)}
        <line x1="88" y1="42" x2="108" y2="42" stroke="${C.deep}" stroke-width="4" stroke-linecap="round"/>
        ${limb(28, 100, 62, 88, 5.5)}
        ${limb(62, 88, 92, 76, 7, C.accent)}
        ${limb(90, 76, 96, 44, 4.5)}
        ${figHead(102, 72)}
        ${arrow(84, 68, 84, 48)}
      `,
      end: () => `
        ${floor(104)}
        <line x1="88" y1="42" x2="108" y2="42" stroke="${C.deep}" stroke-width="4" stroke-linecap="round"/>
        ${limb(28, 100, 64, 74, 5.5)}
        ${limb(64, 74, 94, 52, 7, C.accent)}
        ${limb(92, 52, 96, 44, 4.5)}
        ${figHead(104, 46)}
        ${arrow(82, 46, 82, 66)}
      `
    },
    ohp: {
      start: () => `
        ${floor(104)}
        ${figHead(70, 26)}
        ${limb(70, 34, 70, 64, 9)}
        ${limb(70, 64, 62, 100, 5.5)}
        ${limb(70, 64, 78, 100, 5.5)}
        ${limb(62, 36, 48, 46, 4.5, C.accent)}
        ${limb(48, 46, 48, 28, 4.5, C.accent)}
        ${limb(78, 36, 92, 46, 4.5, C.accent)}
        ${limb(92, 46, 92, 28, 4.5, C.accent)}
        <rect x="43" y="24" width="10" height="5" rx="2" fill="${C.deep}"/>
        <rect x="87" y="24" width="10" height="5" rx="2" fill="${C.deep}"/>
        ${arrow(38, 34, 38, 14)}
        ${arrow(102, 34, 102, 14)}
      `,
      end: () => `
        ${floor(104)}
        ${figHead(70, 32)}
        ${limb(70, 40, 70, 68, 9)}
        ${limb(70, 68, 62, 100, 5.5)}
        ${limb(70, 68, 78, 100, 5.5)}
        ${limb(62, 42, 54, 16, 4.5, C.accent)}
        ${limb(78, 42, 86, 16, 4.5, C.accent)}
        <rect x="49" y="10" width="10" height="5" rx="2" fill="${C.deep}"/>
        <rect x="81" y="10" width="10" height="5" rx="2" fill="${C.deep}"/>
        ${arrow(38, 16, 38, 34)}
        ${arrow(102, 16, 102, 34)}
      `
    },
    bench_press: {
      start: () => `
        ${floor(104)}
        <rect x="26" y="76" width="84" height="8" rx="3" fill="${C.prop}"/>
        ${limb(38, 70, 82, 70, 8, C.accent)}
        ${figHead(28, 66)}
        ${limb(82, 70, 100, 74, 5)}
        ${limb(100, 74, 100, 100, 5)}
        ${limb(46, 70, 46, 56, 4.5)}
        <rect x="41" y="51" width="10" height="5" rx="2" fill="${C.deep}"/>
        ${arrow(58, 56, 58, 34)}
      `,
      end: () => `
        ${floor(104)}
        <rect x="26" y="76" width="84" height="8" rx="3" fill="${C.prop}"/>
        ${limb(38, 70, 82, 70, 8, C.accent)}
        ${figHead(28, 66)}
        ${limb(82, 70, 100, 74, 5)}
        ${limb(100, 74, 100, 100, 5)}
        ${limb(46, 70, 46, 36, 4.5)}
        <rect x="41" y="30" width="10" height="5" rx="2" fill="${C.deep}"/>
        ${arrow(58, 34, 58, 56)}
      `
    },
    lateral_raise: {
      start: () => `
        ${floor(104)}
        ${figHead(70, 22)}
        ${limb(70, 30, 70, 60, 9)}
        ${limb(70, 60, 62, 100, 5.5)}
        ${limb(70, 60, 78, 100, 5.5)}
        ${limb(61, 34, 54, 62, 4.5, C.accent)}
        ${limb(79, 34, 86, 62, 4.5, C.accent)}
        <rect x="49" y="63" width="9" height="5" rx="2" fill="${C.deep}"/>
        <rect x="82" y="63" width="9" height="5" rx="2" fill="${C.deep}"/>
        ${arrow(46, 56, 32, 38)}
        ${arrow(94, 56, 108, 38)}
      `,
      end: () => `
        ${floor(104)}
        ${figHead(70, 22)}
        ${limb(70, 30, 70, 60, 9)}
        ${limb(70, 60, 62, 100, 5.5)}
        ${limb(70, 60, 78, 100, 5.5)}
        ${limb(61, 34, 28, 34, 4.5, C.accent)}
        ${limb(79, 34, 112, 34, 4.5, C.accent)}
        <rect x="22" y="31" width="9" height="5" rx="2" fill="${C.deep}"/>
        <rect x="109" y="31" width="9" height="5" rx="2" fill="${C.deep}"/>
        ${arrow(32, 42, 46, 56)}
        ${arrow(108, 42, 94, 56)}
      `
    },
    bicep_curl: {
      start: () => `
        ${floor(104)}
        ${figHead(68, 22)}
        ${limb(68, 30, 68, 60, 8)}
        ${limb(68, 60, 68, 100, 5.5)}
        ${limb(68, 34, 68, 62, 4.5, C.accent)}
        <rect x="64" y="63" width="10" height="5" rx="2" fill="${C.deep}"/>
        ${arrow(82, 58, 86, 36)}
      `,
      end: () => `
        ${floor(104)}
        ${figHead(68, 22)}
        ${limb(68, 30, 68, 60, 8)}
        ${limb(68, 60, 68, 100, 5.5)}
        ${limb(68, 34, 68, 52, 4.5, C.accent)}
        <rect x="74" y="32" width="10" height="5" rx="2" fill="${C.deep}"/>
        ${limb(68, 52, 78, 36, 4.5, C.accent)}
        ${arrow(86, 38, 82, 58)}
      `
    },
    tricep_pushdown: {
      start: () => `
        ${floor(104)}
        <rect x="96" y="14" width="8" height="90" rx="3" fill="${C.prop}"/>
        ${figHead(56, 22)}
        ${limb(56, 30, 58, 60, 7.5)}
        ${limb(58, 60, 54, 100, 5.5)}
        ${limb(56, 34, 62, 52, 4.5, C.accent)}
        ${limb(62, 52, 82, 42, 4.5, C.accent)}
        <line x1="82" y1="42" x2="96" y2="18" stroke="${C.deep}" stroke-width="2"/>
        ${arrow(84, 48, 84, 68)}
      `,
      end: () => `
        ${floor(104)}
        <rect x="96" y="14" width="8" height="90" rx="3" fill="${C.prop}"/>
        ${figHead(56, 22)}
        ${limb(56, 30, 58, 60, 7.5)}
        ${limb(58, 60, 54, 100, 5.5)}
        ${limb(56, 34, 62, 52, 4.5, C.accent)}
        ${limb(62, 52, 76, 70, 4.5, C.accent)}
        <line x1="76" y1="70" x2="96" y2="18" stroke="${C.deep}" stroke-width="2"/>
        ${arrow(82, 68, 82, 48)}
      `
    },
    bench_dip: {
      start: () => `
        ${floor(104)}
        <rect x="20" y="68" width="28" height="36" rx="4" fill="${C.propLight}" stroke="${C.prop}" stroke-width="1.5"/>
        ${limb(46, 68, 52, 52, 4.5, C.accent)}
        ${limb(52, 52, 58, 72, 7)}
        ${limb(58, 72, 92, 98, 5.5)}
        ${figHead(56, 40)}
        ${arrow(64, 52, 64, 72)}
      `,
      end: () => `
        ${floor(104)}
        <rect x="20" y="68" width="28" height="36" rx="4" fill="${C.propLight}" stroke="${C.prop}" stroke-width="1.5"/>
        ${limb(46, 68, 46, 78, 4.5, C.accent)}
        ${limb(46, 78, 58, 86, 7)}
        ${limb(58, 86, 94, 98, 5.5)}
        ${figHead(56, 56)}
        ${arrow(64, 72, 64, 52)}
      `
    },
    dead_bug: {
      start: () => `
        ${floor(100)}
        ${limb(32, 94, 72, 94, 7, C.accent)}
        ${figHead(22, 90)}
        ${limb(42, 94, 42, 62, 4.5)}
        ${limb(72, 94, 72, 68, 5.5)}
        ${limb(72, 68, 92, 68, 5.5)}
        ${arrow(44, 56, 22, 70)}
        ${arrow(96, 68, 118, 82)}
      `,
      end: () => `
        ${floor(100)}
        ${limb(32, 94, 72, 94, 7, C.accent)}
        ${figHead(22, 90)}
        ${limb(42, 94, 16, 86, 4.5)}
        ${limb(72, 94, 114, 88, 5.5)}
        ${arrow(20, 74, 42, 60)}
        ${arrow(110, 78, 88, 66)}
      `
    },
    bird_dog: {
      start: () => `
        ${floor(102)}
        ${limb(44, 62, 86, 62, 7, C.accent)}
        ${limb(44, 62, 44, 98, 5)}
        ${limb(86, 62, 86, 98, 4.5)}
        ${figHead(96, 56)}
        ${arrow(38, 60, 16, 60)}
        ${arrow(92, 54, 118, 54)}
      `,
      end: () => `
        ${floor(102)}
        ${limb(46, 62, 86, 62, 7, C.accent)}
        ${limb(46, 62, 46, 98, 5)}
        ${limb(86, 62, 86, 98, 4.5)}
        ${limb(46, 62, 16, 60, 5.5, C.accent)}
        ${limb(86, 62, 118, 58, 4.5, C.accent)}
        ${figHead(94, 54)}
        ${arrow(20, 68, 40, 82)}
      `
    },
    pallof_press: {
      start: () => `
        ${floor(104)}
        <rect x="20" y="18" width="8" height="86" rx="3" fill="${C.prop}"/>
        ${figHead(70, 22)}
        ${limb(70, 30, 70, 60, 8, C.accent)}
        ${limb(64, 60, 60, 100, 5.5)}
        ${limb(76, 60, 80, 100, 5.5)}
        <line x1="28" y1="44" x2="70" y2="44" stroke="${C.deep}" stroke-width="2.2"/>
        <circle cx="70" cy="44" r="4" fill="${C.deep}"/>
        ${arrow(76, 44, 98, 44)}
      `,
      end: () => `
        ${floor(104)}
        <rect x="20" y="18" width="8" height="86" rx="3" fill="${C.prop}"/>
        ${figHead(70, 22)}
        ${limb(70, 30, 70, 60, 8, C.accent)}
        ${limb(64, 60, 60, 100, 5.5)}
        ${limb(76, 60, 80, 100, 5.5)}
        <line x1="28" y1="44" x2="96" y2="44" stroke="${C.deep}" stroke-width="2.2"/>
        <circle cx="96" cy="44" r="4" fill="${C.deep}"/>
        ${arrow(94, 34, 74, 34)}
      `
    },
    side_plank: {
      start: () => `
        ${floor(102)}
        ${limb(26, 98, 70, 80, 6)}
        ${limb(70, 80, 96, 68, 7, C.accent)}
        ${limb(96, 70, 96, 98, 4.5)}
        ${figHead(104, 60)}
        ${arrow(66, 72, 66, 54)}
      `,
      end: () => `
        ${floor(102)}
        ${limb(26, 98, 70, 74, 6)}
        ${limb(70, 74, 96, 58, 7, C.accent)}
        ${limb(96, 60, 96, 98, 4.5)}
        ${limb(92, 58, 92, 32, 4)}
        ${figHead(104, 52)}
      `
    },
    pelvic_tilt: {
      start: () => `
        ${floor(102)}
        ${limb(98, 98, 84, 72, 5.5)}
        ${limb(84, 72, 62, 94, 6.5, C.accent)}
        ${limb(62, 94, 32, 94, 7)}
        ${figHead(22, 90)}
        ${arrow(58, 86, 58, 98)}
      `,
      end: () => `
        ${floor(102)}
        ${limb(98, 98, 84, 72, 5.5)}
        ${limb(84, 72, 62, 97, 6.5, C.accent)}
        ${limb(62, 97, 32, 97, 7)}
        ${figHead(22, 93)}
        ${arrow(60, 76, 48, 88)}
      `
    },
    cat_cow: {
      start: () => `
        ${floor(102)}
        <path d="M42 66 Q66 78 90 66" fill="none" stroke="${C.accent}" stroke-width="7" stroke-linecap="round"/>
        ${limb(42, 66, 42, 98, 5)}
        ${limb(90, 66, 90, 98, 4.5)}
        ${figHead(98, 56)}
        ${arrow(66, 64, 66, 44)}
      `,
      end: () => `
        ${floor(102)}
        <path d="M42 66 Q66 44 90 66" fill="none" stroke="${C.accent}" stroke-width="7" stroke-linecap="round"/>
        ${limb(42, 66, 42, 98, 5)}
        ${limb(90, 66, 90, 98, 4.5)}
        ${figHead(96, 74)}
        ${arrow(66, 48, 66, 68)}
      `
    },
    hip_mobility: {
      start: () => `
        ${floor(102)}
        ${limb(38, 96, 66, 84, 6, C.accent)}
        ${limb(66, 84, 90, 98, 5.5, C.accent)}
        ${limb(66, 84, 64, 52, 7)}
        ${figHead(64, 42)}
        ${arrow(76, 54, 96, 62)}
      `,
      end: () => `
        ${floor(102)}
        ${limb(38, 96, 66, 84, 6, C.accent)}
        ${limb(66, 84, 90, 98, 5.5, C.accent)}
        ${limb(66, 84, 84, 62, 7)}
        ${figHead(90, 54)}
        ${arrow(78, 50, 58, 48)}
      `
    },
    band_pull_apart: {
      start: () => `
        ${floor(104)}
        ${figHead(70, 22)}
        ${limb(70, 30, 70, 60, 8)}
        ${limb(70, 60, 62, 100, 5.5)}
        ${limb(70, 60, 78, 100, 5.5)}
        ${limb(64, 34, 54, 42, 4.5)}
        ${limb(76, 34, 86, 42, 4.5)}
        <line x1="54" y1="42" x2="86" y2="42" stroke="${C.arrow}" stroke-width="3.5" stroke-linecap="round"/>
        ${arrow(48, 34, 28, 34)}
        ${arrow(92, 34, 112, 34)}
      `,
      end: () => `
        ${floor(104)}
        ${figHead(70, 22)}
        ${limb(70, 30, 70, 60, 8)}
        ${limb(70, 60, 62, 100, 5.5)}
        ${limb(70, 60, 78, 100, 5.5)}
        ${limb(64, 34, 28, 36, 4.5, C.accent)}
        ${limb(76, 34, 112, 36, 4.5, C.accent)}
        <line x1="28" y1="36" x2="112" y2="36" stroke="${C.arrow}" stroke-width="3.5" stroke-linecap="round"/>
        ${arrow(34, 46, 54, 46)}
        ${arrow(106, 46, 86, 46)}
      `
    }
  };

  function renderIllustration(type, phase = 'start') {
    const scene = SCENES[type] || SCENES.hip_thrust;
    const content = phase === 'end' ? scene.end() : scene.start();
    return `
      <svg viewBox="0 0 140 112" role="img" aria-label="Схема виконання вправи: ${phase === 'end' ? 'кінцеве' : 'початкове'} положення">
        ${content}
      </svg>
    `;
  }

  function renderDualIllustration(type, englishName = '') {
    const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(englishName + ' proper form tutorial')}`;
    return `
      <div class="illustration-stage">
        <div class="row-between mb-8">
          <div class="fw-700 text-sm">Положення та напрямок руху</div>
          <span class="badge badge-beige">Локальна SVG-схема</span>
        </div>
        <div class="illustration-pair">
          <div class="phase-box" id="phaseBoxStart">
            ${renderIllustration(type, 'start')}
            <div class="phase-label">1. Початок</div>
          </div>
          <div class="phase-box active-phase" id="phaseBoxEnd">
            ${renderIllustration(type, 'end')}
            <div class="phase-label">2. Кінцева фаза</div>
          </div>
        </div>
        <div class="row-between mt-8 wrap">
          <div class="text-xs faint">Пунктирні стрілки показують вектор руху.</div>
          <a href="${ytUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-soft btn-sm">
            Знайти відео ↗
          </a>
        </div>
      </div>
    `;
  }

  window.MyBodyIllustrations = {
    renderIllustration,
    renderDualIllustration
  };
})();
