/*!
 * תפריט נגישות - קוד עצמאי, בלי ספריות ובלי בקשות לשרתים חיצוניים.
 * שימוש: <script src="/a11y-widget.js" data-statement="/הצהרת-נגישות/" defer></script>
 * data-statement (לא חובה): קישור לדף הצהרת הנגישות. בלי הקישור הכפתור לא מוצג.
 * data-theme (לא חובה): "keyforme" - ירוק וכפתור עגול צף. ברירת מחדל: כחול כהה עם מסגרת כתומה, לשונית בצמוד לקצה.
 * ההגדרות נשמרות בדפדפן של הגולש (localStorage) וחלות על כל העמודים.
 */
(function () {
  'use strict';
  if (window.__nxA11y) return;
  window.__nxA11y = true;

  var KEY = 'nx-a11y-v1';
  var script = document.currentScript;
  if (!script || !script.hasAttribute('data-statement')) script = document.querySelector('script[src*="a11y-widget"]') || script;
  var statementUrl = script && script.getAttribute('data-statement');
  var THEMES = {
    /* מפתח עכשיו: כחול כהה של האתר, מסגרת כתומה, לשונית צמודה לקצה */
    carkeynow: { main: '#1e3a5f', dark: '#0f2740', ring: '#f97316',
      btn: 'left:0;border-left:0;border-radius:0 10px 10px 0', panelR: '12px', headR: '9px 9px 0 0' },
    /* קי פור מי: ירוק של האתר, כפתור עגול שצף מעט מהקצה */
    keyforme: { main: '#15803d', dark: '#166534', ring: '#fff',
      btn: 'left:10px;border-radius:50%', panelR: '18px', headR: '15px 15px 0 0' }
  };
  var T = THEMES[(script && script.getAttribute('data-theme')) || ''] || THEMES.carkeynow;
  var SCALES = [0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.5, 1.6];

  var TOGGLES = [
    { id: 'contrast-dark', label: 'ניגודיות גבוהה', group: 'contrast' },
    { id: 'contrast-light', label: 'רקע בהיר', group: 'contrast' },
    { id: 'grayscale', label: 'גווני אפור' },
    { id: 'links', label: 'הדגשת קישורים' },
    { id: 'headings', label: 'הדגשת כותרות' },
    { id: 'font', label: 'גופן קריא' },
    { id: 'spacing', label: 'ריווח טקסט' },
    { id: 'motion', label: 'עצירת אנימציות' },
    { id: 'cursor', label: 'סמן עכבר גדול' },
    { id: 'focus', label: 'הדגשת מיקוד מקלדת' }
  ];

  var state = load();

  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (typeof s.scale !== 'number' || SCALES.indexOf(s.scale) < 0) s.scale = 1;
      return s;
    } catch (e) {
      return { scale: 1 };
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  // הכללים חלים על כל האתר חוץ מהתפריט עצמו
  var P = 'body>:not(#nx-a11y)';
  var ALL = P + ',' + P + ' *';
  var CURSOR = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 24 24'%3E%3Cpath d='M4 2l16 10-7 1.5L9 21z' fill='%23000' stroke='%23fff' stroke-width='1.5' stroke-linejoin='round'/%3E%3C/svg%3E\") 4 2, auto";

  var css = [
    /* כפתור ותפריט */
    '#nx-a11y,#nx-a11y *{box-sizing:border-box;font-family:Arial,Helvetica,sans-serif;letter-spacing:normal;word-spacing:normal;text-transform:none;line-height:1.3}',
    '#nx-a11y-btn{position:fixed;top:50%;transform:translateY(-50%);z-index:2147483000;width:46px;height:46px;padding:0;margin:0;border:2px solid @RING@;@BTN@;background:#1d4ed8;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 10px rgba(0,0,0,.3)}',
    '#nx-a11y-btn:hover{background:#1e40af}',
    '#nx-a11y-btn:focus-visible{outline:3px solid #facc15;outline-offset:2px}',
    '#nx-a11y-btn svg{width:28px;height:28px;fill:currentColor;display:block}',
    '#nx-a11y-panel{position:fixed;left:8px;top:50%;transform:translateY(-50%);z-index:2147483001;width:300px;max-width:calc(100vw - 16px);max-height:calc(100vh - 24px);overflow-y:auto;background:#fff;color:#111;border:2px solid #1d4ed8;border-radius:@PR@;box-shadow:0 8px 30px rgba(0,0,0,.35);direction:rtl;text-align:right;font-size:15px;padding:0}',
    '#nx-a11y-panel[hidden]{display:none}',
    '#nx-a11y-head{display:flex;align-items:center;justify-content:space-between;gap:8px;background:#1d4ed8;color:#fff;padding:10px 14px;border-radius:@HR@;position:sticky;top:0}',
    '#nx-a11y-title{margin:0;font-size:17px;font-weight:700;color:#fff}',
    '#nx-a11y-close{background:transparent;border:2px solid #fff;color:#fff;border-radius:8px;width:34px;height:34px;font-size:20px;line-height:1;cursor:pointer;padding:0}',
    '#nx-a11y-body{padding:12px}',
    '#nx-a11y-size{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 10px;padding:8px 10px;background:#f1f5f9;border-radius:8px;font-size:15px;color:#111}',
    '#nx-a11y-size span{font-weight:700;min-width:48px;text-align:center}',
    '.nx-a11y-sz{width:40px;height:40px;border-radius:8px;border:2px solid #1d4ed8;background:#fff;color:#1d4ed8;font-size:20px;font-weight:700;cursor:pointer;padding:0}',
    '.nx-a11y-sz:disabled{opacity:.4;cursor:default}',
    '#nx-a11y-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
    '.nx-a11y-opt{min-height:48px;padding:8px 6px;border:2px solid #cbd5e1;border-radius:8px;background:#fff;color:#111;font-size:14px;font-weight:600;cursor:pointer;text-align:center}',
    '.nx-a11y-opt:hover{border-color:#1d4ed8}',
    '.nx-a11y-opt[aria-pressed="true"]{background:#1d4ed8;border-color:#1d4ed8;color:#fff}',
    '#nx-a11y-panel button:focus-visible,#nx-a11y-panel a:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}',
    '#nx-a11y-foot{display:flex;flex-direction:column;gap:8px;margin-top:12px}',
    '#nx-a11y-reset{min-height:44px;border:2px solid #b91c1c;border-radius:8px;background:#fff;color:#b91c1c;font-size:15px;font-weight:700;cursor:pointer}',
    '#nx-a11y-stmt{display:block;text-align:center;color:#1d4ed8;font-size:15px;font-weight:700;text-decoration:underline;padding:6px}',
    '@media (max-width:480px){#nx-a11y-btn{width:40px;height:40px}#nx-a11y-btn svg{width:24px;height:24px}#nx-a11y-panel{left:4px;right:4px;width:auto;max-width:none}}',
    '@media print{#nx-a11y{display:none}}',

    /* ההתאמות עצמן */
    'html.nx-grayscale{filter:grayscale(1)}',
    'html.nx-contrast-dark ' + P + ',html.nx-contrast-dark ' + P + ' *{background-color:#000!important;color:#fff!important;border-color:#fff!important;text-shadow:none!important;box-shadow:none!important}',
    'html.nx-contrast-dark body{background:#000!important}',
    'html.nx-contrast-dark ' + P + ' a,html.nx-contrast-dark ' + P + ' a *{color:#ff0!important}',
    'html.nx-contrast-dark ' + P + ' button,html.nx-contrast-dark ' + P + ' input,html.nx-contrast-dark ' + P + ' select,html.nx-contrast-dark ' + P + ' textarea{border:1px solid #fff!important}',
    'html.nx-contrast-dark ' + P + ' svg:not([fill]),html.nx-contrast-dark ' + P + ' svg [fill]:not([fill="none"]){fill:currentColor!important}',
    'html.nx-contrast-light ' + P + ',html.nx-contrast-light ' + P + ' *{background-color:#fff!important;color:#000!important;border-color:#000!important;text-shadow:none!important;box-shadow:none!important}',
    'html.nx-contrast-light body{background:#fff!important}',
    'html.nx-contrast-light ' + P + ' a,html.nx-contrast-light ' + P + ' a *{color:#00c!important}',
    'html.nx-links ' + P + ' a{text-decoration:underline!important;text-underline-offset:3px!important;outline:2px solid #f59e0b!important;outline-offset:1px!important}',
    'html.nx-headings ' + P + ' :is(h1,h2,h3,h4,h5,h6){outline:2px dashed #1d4ed8!important;outline-offset:3px!important;text-decoration:underline!important}',
    'html.nx-font ' + ALL.replace(/,/g, ',html.nx-font ') + '{font-family:Arial,Helvetica,sans-serif!important}',
    'html.nx-spacing ' + ALL.replace(/,/g, ',html.nx-spacing ') + '{letter-spacing:.06em!important;word-spacing:.16em!important;line-height:1.8!important}',
    'html.nx-motion *,html.nx-motion *::before,html.nx-motion *::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}',
    'html.nx-cursor,html.nx-cursor *{cursor:' + CURSOR + '!important}',
    'html.nx-focus ' + P + ' :focus{outline:3px solid #f59e0b!important;outline-offset:2px!important;box-shadow:0 0 0 6px rgba(0,0,0,.6)!important}'
  ].join('\n').replace(/#1d4ed8/g, T.main).replace(/#1e40af/g, T.dark)
    .replace('@RING@', T.ring).replace('@BTN@', T.btn).replace('@PR@', T.panelR).replace('@HR@', T.headR);

  var baseBodyPx = null;

  function apply() {
    var root = document.documentElement;
    TOGGLES.forEach(function (t) {
      root.classList.toggle('nx-' + t.id, !!state[t.id]);
    });
    // הגדלת טקסט: גם יחידות rem (דרך html) וגם גוף הטקסט אם הוגדר בפיקסלים
    if (state.scale === 1) {
      root.style.removeProperty('font-size');
      if (document.body) document.body.style.removeProperty('font-size');
    } else {
      root.style.setProperty('font-size', (state.scale * 100) + '%', 'important');
      if (document.body) {
        if (baseBodyPx === null) {
          var prev = root.style.getPropertyValue('font-size');
          root.style.removeProperty('font-size');
          baseBodyPx = parseFloat(getComputedStyle(document.body).fontSize) || 16;
          var rootPx = parseFloat(getComputedStyle(root).fontSize) || 16;
          // אם גוף הטקסט יורש מ-html אין צורך לגעת בו
          if (Math.abs(baseBodyPx - rootPx) < 0.5) baseBodyPx = 0;
          root.style.setProperty('font-size', prev, 'important');
        }
        if (baseBodyPx) document.body.style.setProperty('font-size', (baseBodyPx * state.scale) + 'px', 'important');
      }
    }
    updateUi();
  }

  var btn, panel, sizeLabel, minus, plus, optButtons = {};

  function updateUi() {
    if (!panel) return;
    sizeLabel.textContent = Math.round(state.scale * 100) + '%';
    var i = SCALES.indexOf(state.scale);
    minus.disabled = i <= 0;
    plus.disabled = i >= SCALES.length - 1;
    TOGGLES.forEach(function (t) {
      optButtons[t.id].setAttribute('aria-pressed', state[t.id] ? 'true' : 'false');
    });
  }

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (text) n.textContent = text;
    return n;
  }

  function build() {
    var style = el('style', { id: 'nx-a11y-style' });
    style.textContent = css;
    document.head.appendChild(style);

    var wrap = el('div', { id: 'nx-a11y' });
    btn = el('button', {
      id: 'nx-a11y-btn', type: 'button',
      'aria-label': 'תפריט נגישות', title: 'תפריט נגישות',
      'aria-expanded': 'false', 'aria-controls': 'nx-a11y-panel'
    });
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm9 7h-6v13h-2v-6h-2v6H9V9H3V7h18v2z"/></svg>';

    panel = el('div', { id: 'nx-a11y-panel', role: 'dialog', 'aria-modal': 'false', 'aria-labelledby': 'nx-a11y-title', hidden: '' });
    var head = el('div', { id: 'nx-a11y-head' });
    head.appendChild(el('div', { id: 'nx-a11y-title', role: 'heading', 'aria-level': '2' }, 'התאמות נגישות'));
    var close = el('button', { id: 'nx-a11y-close', type: 'button', 'aria-label': 'סגירת תפריט הנגישות' }, '×');
    head.appendChild(close);
    panel.appendChild(head);

    var body = el('div', { id: 'nx-a11y-body' });
    var size = el('div', { id: 'nx-a11y-size', role: 'group', 'aria-label': 'גודל טקסט' });
    plus = el('button', { type: 'button', 'class': 'nx-a11y-sz', 'aria-label': 'הגדלת טקסט' }, '+');
    minus = el('button', { type: 'button', 'class': 'nx-a11y-sz', 'aria-label': 'הקטנת טקסט' }, '−');
    var mid = el('div', {});
    mid.appendChild(document.createTextNode('גודל טקסט: '));
    sizeLabel = el('span', { 'aria-live': 'polite' });
    mid.appendChild(sizeLabel);
    size.appendChild(plus);
    size.appendChild(mid);
    size.appendChild(minus);
    body.appendChild(size);

    var grid = el('div', { id: 'nx-a11y-grid' });
    TOGGLES.forEach(function (t) {
      var b = el('button', { type: 'button', 'class': 'nx-a11y-opt', 'aria-pressed': 'false' }, t.label);
      b.addEventListener('click', function () {
        var on = !state[t.id];
        if (on && t.group) {
          TOGGLES.forEach(function (o) { if (o.group === t.group) state[o.id] = false; });
        }
        state[t.id] = on;
        save(); apply();
      });
      optButtons[t.id] = b;
      grid.appendChild(b);
    });
    body.appendChild(grid);

    var foot = el('div', { id: 'nx-a11y-foot' });
    var reset = el('button', { id: 'nx-a11y-reset', type: 'button' }, 'איפוס כל ההגדרות');
    foot.appendChild(reset);
    if (statementUrl) foot.appendChild(el('a', { id: 'nx-a11y-stmt', href: statementUrl }, 'הצהרת נגישות'));
    body.appendChild(foot);
    panel.appendChild(body);

    wrap.appendChild(btn);
    wrap.appendChild(panel);
    document.body.appendChild(wrap);

    function step(d) {
      var i = SCALES.indexOf(state.scale) + d;
      if (i < 0 || i >= SCALES.length) return;
      state.scale = SCALES[i];
      save(); apply();
    }
    plus.addEventListener('click', function () { step(1); });
    minus.addEventListener('click', function () { step(-1); });
    reset.addEventListener('click', function () {
      state = { scale: 1 };
      save(); apply();
    });

    function open() {
      panel.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      close.focus();
    }
    function shut(focusBtn) {
      panel.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
      if (focusBtn) btn.focus();
    }
    btn.addEventListener('click', function () { panel.hidden ? open() : shut(false); });
    close.addEventListener('click', function () { shut(true); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) shut(true);
    });
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !wrap.contains(e.target)) shut(false);
    });
  }

  function init() {
    build();
    apply();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
