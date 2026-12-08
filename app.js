// ─── CURRENCY DEFINITIONS & MULTI-CURRENCY FORMATTER ───
const CURRENCIES = {
  INR: { code: 'INR', symbol: '₹', locale: 'en-IN', name: 'Indian Rupee', system: 'lakhs' },
  USD: { code: 'USD', symbol: '$', locale: 'en-US', name: 'US Dollar', system: 'millions' },
  EUR: { code: 'EUR', symbol: '€', locale: 'de-DE', name: 'Euro', system: 'millions' },
  GBP: { code: 'GBP', symbol: '£', locale: 'en-GB', name: 'British Pound', system: 'millions' },
  AED: { code: 'AED', symbol: 'AED', locale: 'en-AE', name: 'UAE Dirham', system: 'millions' }
};

let currentCurrency = CURRENCIES[localStorage.getItem('emi_currency')] || CURRENCIES.INR;

function fmt(n) {
  if (isNaN(n) || n === null || n === undefined) return (currentCurrency.symbol === 'AED' ? 'AED ' : currentCurrency.symbol) + '0';
  const prefix = currentCurrency.symbol === 'AED' ? 'AED ' : currentCurrency.symbol;
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  if (abs > 0 && abs < 1) return sign + prefix + abs.toFixed(2);
  return sign + prefix + Math.round(abs).toLocaleString(currentCurrency.locale);
}

function fmtC(n) {
  if (isNaN(n) || n === null || n === undefined) return (currentCurrency.symbol === 'AED' ? 'AED ' : currentCurrency.symbol) + '0';
  const sym = currentCurrency.symbol === 'AED' ? 'AED ' : currentCurrency.symbol;
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n);
  if (currentCurrency.system === 'lakhs') {
    if (abs >= 1e7) return sign + sym + (abs/1e7).toFixed(2) + ' Cr';
    if (abs >= 1e5) return sign + sym + (abs/1e5).toFixed(2) + ' L';
    if (abs >= 1000) return sign + sym + (abs/1000).toFixed(1) + ' K';
    return fmt(n);
  } else {
    if (abs >= 1e9) return sign + sym + (abs/1e9).toFixed(2) + ' B';
    if (abs >= 1e6) return sign + sym + (abs/1e6).toFixed(2) + ' M';
    if (abs >= 1e3) return sign + sym + (abs/1e3).toFixed(1) + ' K';
    return fmt(n);
  }
}

function fmtShort(n) {
  if (isNaN(n) || n === null || n === undefined) return '0';
  const abs = Math.abs(n);
  const sym = currentCurrency.symbol === 'AED' ? 'AED ' : currentCurrency.symbol;
  const sign = n < 0 ? '-' : '';
  if (currentCurrency.system === 'lakhs') {
    if (abs >= 1e7) return sign + sym + (abs / 1e7).toFixed(abs % 1e7 === 0 ? 0 : 1).replace(/\.0$/, '') + 'Cr';
    if (abs >= 1e5) return sign + sym + (abs / 1e5).toFixed(abs % 1e5 === 0 ? 0 : 1).replace(/\.0$/, '') + 'L';
    if (abs >= 1e3) return sign + sym + (abs / 1e3).toFixed(abs % 1e3 === 0 ? 0 : 1).replace(/\.0$/, '') + 'K';
    return sign + sym + Math.round(abs);
  }
  if (abs >= 1e9) return sign + sym + (abs / 1e9).toFixed(1).replace(/\.0$/, '') + 'B';
  if (abs >= 1e6) return sign + sym + (abs / 1e6).toFixed(1).replace(/\.0$/, '') + 'M';
  if (abs >= 1e3) return sign + sym + (abs / 1e3).toFixed(1).replace(/\.0$/, '') + 'K';
  return sign + sym + Math.round(abs);
}

// ─── NUMBER TO WORDS CONVERTER (Indian & International) ───
const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function convertBelowThousand(n) {
  let s = '';
  if (n >= 100) {
    s += ONES[Math.floor(n / 100)] + ' Hundred ';
    n %= 100;
  }
  if (n >= 20) {
    s += TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
  } else if (n > 0) {
    s += ONES[n];
  }
  return s.trim();
}

function convertNumberToIndianWords(n) {
  if (n === 0) return 'Zero';
  let cr = Math.floor(n / 1e7);
  n %= 1e7;
  let lk = Math.floor(n / 1e5);
  n %= 1e5;
  let th = Math.floor(n / 1000);
  n %= 1000;
  let rem = n;

  let parts = [];
  if (cr > 0) parts.push(convertNumberToIndianWords(cr) + ' Crore' + (cr > 1 ? 's' : ''));
  if (lk > 0) parts.push(convertBelowThousand(lk) + ' Lakh' + (lk > 1 ? 's' : ''));
  if (th > 0) parts.push(convertBelowThousand(th) + ' Thousand');
  if (rem > 0) parts.push(convertBelowThousand(rem));

  return parts.join(' ').trim();
}

function convertNumberToInternationalWords(n) {
  if (n === 0) return 'Zero';
  let b = Math.floor(n / 1e9);
  n %= 1e9;
  let m = Math.floor(n / 1e6);
  n %= 1e6;
  let th = Math.floor(n / 1000);
  n %= 1000;
  let rem = n;

  let parts = [];
  if (b > 0) parts.push(convertBelowThousand(b) + ' Billion');
  if (m > 0) parts.push(convertBelowThousand(m) + ' Million');
  if (th > 0) parts.push(convertBelowThousand(th) + ' Thousand');
  if (rem > 0) parts.push(convertBelowThousand(rem));

  return parts.join(' ').trim();
}

function formatAmountInWords(num, curr = currentCurrency) {
  num = Math.round(parseFloat(num) || 0);
  if (!num || num <= 0) return '';
  const sym = curr.symbol === 'AED' ? 'AED ' : curr.symbol;

  if (curr.system === 'lakhs') {
    let shortTxt = '';
    const words = convertNumberToIndianWords(num);
    if (num >= 1e7) {
      const cr = (num / 1e7).toFixed(2).replace(/\.00$/, '');
      shortTxt = `${sym}${cr} Crore${num >= 2e7 ? 's' : ''}`;
    } else if (num >= 1e5) {
      const lk = (num / 1e5).toFixed(2).replace(/\.00$/, '');
      shortTxt = `${sym}${lk} Lakh${num >= 2e5 ? 's' : ''}`;
    } else if (num >= 1000) {
      const th = (num / 1000).toFixed(1).replace(/\.0$/, '');
      shortTxt = `${sym}${th}K`;
    } else {
      shortTxt = `${sym}${num}`;
    }
    return `${shortTxt} • ${words} Rupees`;
  } else {
    let shortTxt = '';
    const words = convertNumberToInternationalWords(num);
    const currName = curr.code === 'USD' ? 'Dollars' : curr.code === 'EUR' ? 'Euros' : curr.code === 'GBP' ? 'Pounds' : 'Dirhams';
    if (num >= 1e9) {
      const b = (num / 1e9).toFixed(2).replace(/\.00$/, '');
      shortTxt = `${sym}${b} Billion`;
    } else if (num >= 1e6) {
      const m = (num / 1e6).toFixed(2).replace(/\.00$/, '');
      shortTxt = `${sym}${m} Million`;
    } else if (num >= 1000) {
      const k = (num / 1000).toFixed(1).replace(/\.0$/, '');
      shortTxt = `${sym}${k}K`;
    } else {
      shortTxt = `${sym}${num}`;
    }
    return `${shortTxt} • ${words} ${currName}`;
  }
}

function updateAmountInWords(inputId, badgeId) {
  const inp = document.getElementById(inputId);
  const badge = document.getElementById(badgeId);
  if (!inp || !badge) return;
  const val = parseFloat(inp.value) || 0;
  if (val > 0) {
    badge.textContent = formatAmountInWords(val);
    badge.style.display = 'block';
  } else {
    badge.style.display = 'none';
  }
}

function updateAllAmountInWords() {
  updateAmountInWords('ep-i', 'ep-words');
  updateAmountInWords('prepay-monthly', 'prepay-mo-words');
  updateAmountInWords('prepay-yearly', 'prepay-yr-words');
  updateAmountInWords('sa-i', 'sa-words');
  updateAmountInWords('ca-i', 'ca-words');
  updateAmountInWords('la-i', 'la-words');
  updateAmountInWords('fp-i', 'fp-words');
  updateAmountInWords('ra-i', 'ra-words');
  updateAmountInWords('cl-p-i', 'cl-words');
  updateAmountInWords('bt-p-i', 'bt-words');
  updateAmountInWords('tu-p-i', 'tu-p-words');
  updateAmountInWords('tu-amt-i', 'tu-amt-words');
}

function setCurrency(code) {
  if (!CURRENCIES[code]) return;
  currentCurrency = CURRENCIES[code];
  localStorage.setItem('emi_currency', code);
  updateCurrencyUI();

  calculateEMI();
  calculateSIP();
  compareLoanProducts();
  calcBalanceTransfer();
  calcTopUp();
  compareInvestments();
  calculateFD();
  calculateRD();
  calculateLumpsum();
  calcAvg();
  updateAllAmountInWords();
  updateAllSliderFills();
  if (typeof updateTaxBenefits === 'function') updateTaxBenefits();

  const menu = document.getElementById('currency-menu');
  if (menu) menu.classList.remove('show');
  const btn = document.getElementById('currency-toggle-btn');
  if (btn) btn.setAttribute('aria-expanded', 'false');

  triggerHaptic('medium');
  showToast(`Currency set to ${currentCurrency.code} (${currentCurrency.symbol})`);
}

function toggleCurrencyMenu() {
  const menu = document.getElementById('currency-menu');
  const btn = document.getElementById('currency-toggle-btn');
  if (!menu) return;
  const isShown = menu.classList.toggle('show');
  if (btn) btn.setAttribute('aria-expanded', isShown ? 'true' : 'false');
  triggerHaptic('light');
}

function updateCurrencyUI() {
  const topSym = document.getElementById('topbar-curr-sym');
  if (topSym) topSym.textContent = currentCurrency.symbol;

  document.querySelectorAll('.curr-opt').forEach(opt => {
    opt.classList.toggle('active', opt.dataset.val === currentCurrency.code);
  });

  document.querySelectorAll('.curr-pfx, .inp-pfx').forEach(pfx => {
    if (pfx.id === 'bt-fee-pfx') {
      const activeFeeBtn = document.querySelector('.fee-type-btn.active');
      pfx.style.display = (activeFeeBtn && activeFeeBtn.dataset.btFeeType === 'flat') ? 'flex' : 'none';
      pfx.textContent = currentCurrency.symbol;
      return;
    }
    pfx.textContent = currentCurrency.symbol;
  });

  // Update currency-based preset chips and milestone labels
  const amountActions = new Set(['set-loan-amount', 'set-sip-monthly', 'set-bt-principal', 'set-tu-orig-principal', 'set-tu-amt']);
  document.querySelectorAll('.preset-chip[data-action], .sl-milestone-btn[data-action]').forEach(btn => {
    if (amountActions.has(btn.dataset.action)) {
      const v = parseFloat(btn.dataset.val);
      if (!isNaN(v)) {
        const formatted = fmtShort(v);
        btn.textContent = btn.classList.contains('sl-milestone-btn')
          ? formatted.replace(/^(AED |₹|\$|€|£)/, '')
          : formatted;
        if (btn.hasAttribute('aria-label')) {
          btn.setAttribute('aria-label', `Set amount to ${formatted}`);
        }
      }
    }
  });

  // Update slider min/max labels for currency-based range sliders
  document.querySelectorAll('.sl-wrap').forEach(wrap => {
    const sl = wrap.querySelector('input[type=range]');
    const field = wrap.closest('.field');
    const pfx = field && field.querySelector('.inp-pfx');
    const lbl = wrap.querySelector('.sl-lbl');
    if (sl && pfx && pfx.style.display !== 'none' && lbl) {
      const spans = lbl.querySelectorAll('span');
      if (spans.length === 2) {
        spans[0].textContent = fmtShort(parseFloat(sl.min) || 0);
        spans[1].textContent = fmtShort(parseFloat(sl.max) || 0);
      }
    }
  });
}

// ── Slider fill & tooltip engine ──────────────────────────────
function updateSliderFill(sl) {
  if (!sl) return;
  const min = parseFloat(sl.min) || 0;
  const max = parseFloat(sl.max) || 100;
  const val = parseFloat(sl.value) || 0;
  const pct = Math.min(100, Math.max(0, ((val - min) / (max - min)) * 100));
  sl.style.backgroundImage = `linear-gradient(90deg, #00e5a0 ${pct}%, var(--slider-track) ${pct}%)`;

  // Update tooltip
  const wrap = sl.closest('.sl-wrap');
  if (!wrap) return;
  let tip = wrap.querySelector('.sl-tooltip');
  if (!tip) {
    tip = document.createElement('div');
    tip.className = 'sl-tooltip';
    wrap.insertBefore(tip, sl);
  }
  // Format the tooltip label
  tip.textContent = formatSliderVal(sl, val);

  // Measure track width
  const trackW = sl.offsetWidth || sl.getBoundingClientRect().width;
  if (trackW <= 0) return; // Slider is currently in a hidden tab/subtab

  const thumbRadius = 11;
  const thumbCenter = (pct / 100) * (trackW - thumbRadius * 2) + thumbRadius;

  // Clamp tooltip within container edges so it never clips or pokes outside card edges
  const tipWidth = tip.offsetWidth || 56;
  const halfTip = tipWidth / 2;
  const minLeft = halfTip;
  const maxLeft = trackW - halfTip;
  const clampedLeft = Math.max(minLeft, Math.min(maxLeft, thumbCenter));

  tip.style.left = clampedLeft + 'px';

  // Offset the pointer arrow if the bubble is clamped near edges
  const arrowOffset = Math.round(thumbCenter - clampedLeft);
  tip.style.setProperty('--arrow-offset', `${arrowOffset}px`);
}

function formatSliderVal(sl, val) {
  const slWrap = sl.closest('.sl-wrap');
  const container = slWrap ? slWrap.parentElement : sl.closest('.field');
  const pfx = container && container.querySelector('.inp-pfx');
  if (pfx && pfx.style.display !== 'none') {
    return fmtC(val);
  }
  // % sliders
  const sfx = container && container.querySelector('.inp-sfx');
  if (sfx) {
    const unit = sfx.textContent.trim();
    return val + (unit === '%' ? '%' : ' ' + unit);
  }
  return val;
}

let _slidersInitialized = false;
function updateAllSliderFills() {
  document.querySelectorAll('input[type=range]').forEach(sl => updateSliderFill(sl));
}

function initAllSliders() {
  updateAllSliderFills();
  if (_slidersInitialized) return;
  _slidersInitialized = true;

  document.querySelectorAll('input[type=range]').forEach(sl => {
    const setDragState = (dragging) => {
      const wrap = sl.closest('.sl-wrap');
      if (wrap) {
        wrap.classList.toggle('dragging', dragging);
        if (dragging) updateSliderFill(sl);
      }
    };

    sl.addEventListener('pointerdown', () => setDragState(true));
    sl.addEventListener('mousedown', () => setDragState(true));
    sl.addEventListener('touchstart', () => setDragState(true), { passive: true });

    sl.addEventListener('input', () => {
      setDragState(true);
      updateSliderFill(sl);
      triggerHaptic('light');
    });
    sl.addEventListener('change', () => {
      setDragState(false);
      updateSliderFill(sl);
      triggerHaptic('medium');
    });
  });

  // Global release handlers ensure tooltips NEVER get stuck visible
  const clearAllDragging = () => {
    document.querySelectorAll('.sl-wrap.dragging').forEach(w => w.classList.remove('dragging'));
  };
  window.addEventListener('pointerup', clearAllDragging);
  window.addEventListener('pointercancel', clearAllDragging);
  window.addEventListener('mouseup', clearAllDragging);
  window.addEventListener('touchend', clearAllDragging);
  window.addEventListener('touchcancel', clearAllDragging);
}

function syncActivePresetChips() {
  const mappings = [
    { action: 'set-loan-amount', inputId: 'ep-i' },
    { action: 'set-loan-rate', inputId: 'er-i' },
    { action: 'set-loan-tenure', inputId: 'eyr-i', extraCheck: () => (parseFloat(document.getElementById('emo-i')?.value) || 0) === 0 },
    { action: 'set-sip-monthly', inputId: 'sa-i' },
    { action: 'set-sip-rate', inputId: 'sr-i' },
    { action: 'set-sip-tenure', inputId: 'st-i' },
    { action: 'set-bt-principal', inputId: 'bt-p-i' },
    { action: 'set-tu-orig-principal', inputId: 'tu-p-i' },
    { action: 'set-tu-amt', inputId: 'tu-amt-i' }
  ];
  mappings.forEach(m => {
    const inp = document.getElementById(m.inputId);
    if (!inp) return;
    const cur = parseFloat(inp.value);
    const extraOk = m.extraCheck ? m.extraCheck() : true;
    document.querySelectorAll(`.preset-chip[data-action="${m.action}"]`).forEach(btn => {
      const val = parseFloat(btn.dataset.val);
      btn.classList.toggle('active', extraOk && !isNaN(cur) && Math.abs(cur - val) < 1e-6);
    });
  });
}

// Sync input & sliders with validation and bounds clamping
function syncInputToSlider(sId, iId) {
  const s = document.getElementById(sId), i = document.getElementById(iId);
  if (s && i) {
    i.value = s.value;
    const wrap = i.closest('.inp-wrap') || i;
    wrap.classList.remove('is-invalid');
    i.classList.remove('is-invalid');
    updateSliderFill(s);
  }
  if (typeof updateTaxBenefits === 'function') updateTaxBenefits();
  savePreferences();
}
const i2s = syncInputToSlider;

function syncSliderToInput(iId, sId, mn, mx) {
  const i = document.getElementById(iId), s = document.getElementById(sId);
  if (!i || !s) return;
  const wrap = i.closest('.inp-wrap') || i;
  let v = parseFloat(i.value);
  if (isNaN(v) || (mn !== undefined && v < mn) || (mx !== undefined && v > mx)) {
    wrap.classList.add('is-invalid');
    i.classList.add('is-invalid');
  } else {
    wrap.classList.remove('is-invalid');
    i.classList.remove('is-invalid');
  }
  if (isNaN(v)) return;
  s.value = Math.min(Math.max(v, mn !== undefined ? mn : 0), mx !== undefined ? mx : Infinity);
  updateSliderFill(s);
  if (typeof updateTaxBenefits === 'function') updateTaxBenefits();
  savePreferences();
}
const s2i = syncSliderToInput;

function clampInputValue(iId, mn, mx) {
  const i = document.getElementById(iId);
  if (!i) return;
  const wrap = i.closest('.inp-wrap') || i;
  let v = parseFloat(i.value);
  if (isNaN(v)) v = mn || 0;
  v = Math.min(Math.max(v, mn !== undefined ? mn : -Infinity), mx !== undefined ? mx : Infinity);
  i.value = v;
  wrap.classList.remove('is-invalid');
  i.classList.remove('is-invalid');
}

// Donut Chart renderer
function updateDonut(id1, id2, v1, v2) {
  const t = v1 + v2;
  if (t <= 0) return;
  const C = 2 * Math.PI * 66; // exact circumference: ~414.69023
  const s1 = (v1 / t) * C;
  const s2 = (v2 / t) * C;
  const e1 = document.getElementById(id1);
  const e2 = document.getElementById(id2);
  if (e1) {
    e1.setAttribute('stroke-dasharray', s1 + ' ' + (C - s1));
    e1.setAttribute('stroke-dashoffset', '0');
  }
  if (e2) {
    e2.setAttribute('stroke-dasharray', s2 + ' ' + (C - s2));
    e2.setAttribute('stroke-dashoffset', -s1);
  }
}

// Toast helper
let _toastTimer = null;
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

// ─── 1. HAPTIC FEEDBACK ENGINE ───
let _lastHapticTime = 0;
let _hasUserInteracted = false;
['pointerdown', 'keydown', 'touchstart'].forEach(evt => {
  window.addEventListener(evt, () => { _hasUserInteracted = true; }, { once: true, passive: true });
});

function triggerHaptic(type = 'light') {
  if (!('vibrate' in navigator)) return;
  if (!_hasUserInteracted || (navigator.userActivation && !navigator.userActivation.hasBeenActive)) return;
  const now = performance.now();
  if (type === 'light' && now - _lastHapticTime < 50) return; // throttle slider ticks
  _lastHapticTime = now;
  try {
    if (type === 'light') navigator.vibrate(6);
    else if (type === 'medium') navigator.vibrate(12);
    else if (type === 'success') navigator.vibrate([8, 35, 12]);
  } catch (e) {}
}

// ─── 2. NUMBER COUNTER ANIMATION ENGINE ───
const _animatedValues = {};
function animateNumber(id, endVal, formatFn = fmt, duration = 280) {
  const el = document.getElementById(id);
  if (!el) return;
  if (isNaN(endVal)) { el.textContent = formatFn(0); return; }

  const startVal = _animatedValues[id] !== undefined ? _animatedValues[id] : endVal;
  _animatedValues[id] = endVal;

  if (Math.abs(endVal - startVal) < 1 || duration <= 0 || _isRestoring) {
    el.textContent = formatFn(endVal);
    return;
  }

  if (el._animFrame) cancelAnimationFrame(el._animFrame);

  const startTime = performance.now();
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out cubic
    const ease = 1 - Math.pow(1 - progress, 3);
    const current = startVal + (endVal - startVal) * ease;
    el.textContent = formatFn(current);
    if (progress < 1) {
      el._animFrame = requestAnimationFrame(update);
    } else {
      el.textContent = formatFn(endVal);
      el._animFrame = null;
    }
  }
  el._animFrame = requestAnimationFrame(update);
}

// ─── 3. SKELETON SHIMMER EFFECT ───
function triggerSkeletonShimmer() {
  const targets = document.querySelectorAll('.res-val, .pie-center-val, .tax-val, .afford-box-val');
  targets.forEach(el => el.classList.add('skeleton'));
  setTimeout(() => {
    targets.forEach(el => el.classList.remove('skeleton'));
  }, 320);
}

// ─── 4. FLOATING EMI PILL CONTROLLER ───
function updateFloatingPill(emiVal) {
  const pillVal = document.getElementById('pill-emi-val');
  if (pillVal) pillVal.textContent = fmt(emiVal);
}

function scrollToEmiResults() {
  triggerHaptic('medium');
  const resCard = document.getElementById('emi-results-card') || document.querySelector('#tab-emi .page-body .card:nth-of-type(2)');
  if (resCard) {
    resCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

function initFloatingPill() {
  const pill = document.getElementById('floating-emi-pill');
  const emiPanel = document.getElementById('tab-emi');
  if (!pill || !emiPanel) return;

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const isEmiActive = emiPanel.classList.contains('active');
        if (!isEmiActive) {
          pill.classList.remove('visible');
          ticking = false;
          return;
        }
        const resCard = document.getElementById('emi-results-card') || emiPanel.querySelector('.page-body .card:nth-of-type(2)');
        if (!resCard) {
          pill.classList.remove('visible');
          ticking = false;
          return;
        }
        const rect = resCard.getBoundingClientRect();
        if (rect.bottom < 80) {
          pill.classList.add('visible');
        } else {
          pill.classList.remove('visible');
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

// ─── 5. SMART LOAN AFFORDABILITY INDICATOR ───
window._lastCalculatedEmi = 43391;
function updateAffordability(currentEmi) {
  const emi = currentEmi !== undefined ? currentEmi : (window._lastCalculatedEmi || 0);
  window._lastCalculatedEmi = emi;

  const minSal = emi > 0 ? emi / 0.40 : 0;
  const recSal = emi > 0 ? emi / 0.30 : 0;

  const minSalEl = document.getElementById('afford-min-salary');
  const recSalEl = document.getElementById('afford-rec-salary');
  if (minSalEl) minSalEl.textContent = fmt(minSal);
  if (recSalEl) recSalEl.textContent = fmt(recSal);

  const userSalaryInp = document.getElementById('user-salary-inp');
  const userSal = userSalaryInp ? parseFloat(userSalaryInp.value) || 0 : 0;

  const dtiReadout = document.getElementById('user-dti-pct');
  const dtiGauge = document.getElementById('dti-gauge-bar');
  const statusBadge = document.getElementById('afford-status-badge');

  if (userSal <= 0 || emi <= 0) {
    if (dtiReadout) dtiReadout.textContent = 'Enter salary above to calculate DTI';
    if (dtiGauge) dtiGauge.style.width = '0%';
    if (statusBadge) {
      statusBadge.textContent = 'Awaiting Salary';
      statusBadge.className = 'afford-badge badge-safe';
    }
    return;
  }

  const dtiPct = Math.round((emi / userSal) * 100);
  const clampedWidth = Math.min(100, Math.max(4, dtiPct));

  if (dtiGauge) {
    dtiGauge.style.width = clampedWidth + '%';
    if (dtiPct <= 35) {
      dtiGauge.style.background = 'linear-gradient(90deg, #00e5a0, #38bdf8)';
    } else if (dtiPct <= 45) {
      dtiGauge.style.background = 'linear-gradient(90deg, #38bdf8, #ffb930)';
    } else {
      dtiGauge.style.background = 'linear-gradient(90deg, #ffb930, #ff5f6d)';
    }
  }

  if (dtiReadout) {
    dtiReadout.textContent = `EMI is ${dtiPct}% of your monthly take-home`;
  }

  if (statusBadge) {
    if (dtiPct <= 35) {
      statusBadge.textContent = 'Safe & Approved (<35%)';
      statusBadge.className = 'afford-badge badge-safe';
    } else if (dtiPct <= 45) {
      statusBadge.textContent = 'Moderate Burden (35-45%)';
      statusBadge.className = 'afford-badge badge-mod';
    } else {
      statusBadge.textContent = 'High Debt Burden (>45%)';
      statusBadge.className = 'afford-badge badge-high';
    }
  }
}

// ─── 6. WHAT-IF SCENARIOS MATRIX ───
function updateWhatIfScenarios(P, rate, nMonths, baselineEmi, baselineTotalInt) {
  const container = document.getElementById('whatif-grid');
  if (!container || !P || !rate || !nMonths) return;

  function calcSim(pVal, annualRate, mos) {
    const r = annualRate / 100 / 12;
    if (r === 0) return { emi: pVal / mos, totInt: 0 };
    const pow = Math.pow(1 + r, mos);
    const emiVal = pVal * r * pow / (pow - 1);
    return { emi: emiVal, totInt: emiVal * mos - pVal };
  }

  // 1. Scenario Rate Drop (-0.50% p.a.)
  const rateDrop = Math.max(0.5, rate - 0.5);
  const simRate = calcSim(P, rateDrop, nMonths);
  const savedRateInt = Math.max(0, baselineTotalInt - simRate.totInt);

  // 2. Scenario Shorter Tenure (-5 years or -2 years or -6 months if small)
  const tenureCutMonths = nMonths > 120 ? 60 : (nMonths > 48 ? 24 : (nMonths > 18 ? 12 : Math.floor(nMonths / 2)));
  const shorterMonths = Math.max(6, nMonths - tenureCutMonths);
  const actualCutMonths = Math.max(0, nMonths - shorterMonths);
  const simTenure = calcSim(P, rate, shorterMonths);
  const savedTenureInt = Math.max(0, baselineTotalInt - simTenure.totInt);
  const cutLabel = actualCutMonths >= 12 ? `-${Math.round(actualCutMonths / 12)} Yrs` : `-${actualCutMonths} Mos`;
  const newTenureLabel = shorterMonths >= 12
    ? `${Math.floor(shorterMonths / 12)}Y${shorterMonths % 12 ? ' ' + (shorterMonths % 12) + 'M' : ''}`
    : `${shorterMonths}M`;

  // 3. Scenario Extra Prepayment (+5,000 / month)
  const extraPmt = 5000;
  let simBal = P;
  let prepayMonths = 0;
  let prepayTotalInt = 0;
  const r = rate / 100 / 12;
  const maxIterations = Math.min(1200, Math.max(nMonths * 2, 600));
  const minRequiredPayment = simBal * r;
  if ((baselineEmi + extraPmt) > minRequiredPayment) {
    while (simBal > 0.01 && prepayMonths < maxIterations) {
      prepayMonths++;
      const ip = simBal * r;
      prepayTotalInt += ip;
      const pp = Math.min((baselineEmi + extraPmt) - ip, simBal);
      if (pp <= 0) break;
      simBal -= pp;
    }
  }
  const savedPrepayInt = Math.max(0, baselineTotalInt - prepayTotalInt);
  const savedPrepayYears = Math.max(0, (nMonths - prepayMonths) / 12).toFixed(1);

  container.innerHTML = `
    <div class="whatif-col">
      <div class="whatif-tag">Current Baseline</div>
      <div class="whatif-emi">${fmt(baselineEmi)}</div>
      <div class="whatif-emi-lbl">Monthly EMI</div>
      <div class="whatif-meta">
        <div class="whatif-meta-row"><span>Rate:</span><b>${rate.toFixed(1)}%</b></div>
        <div class="whatif-meta-row"><span>Tenure:</span><b>${Math.floor(nMonths/12)}Y ${nMonths%12}M</b></div>
        <div class="whatif-meta-row"><span>Total Interest:</span><b>${fmtC(baselineTotalInt)}</b></div>
      </div>
    </div>

    <div class="whatif-col highlight">
      <div class="whatif-tag">Rate Cut (-0.5%)</div>
      <div class="whatif-emi">${fmt(simRate.emi)}</div>
      <div class="whatif-emi-lbl">Save ${fmt(baselineEmi - simRate.emi)}/mo</div>
      <div class="whatif-meta">
        <div class="whatif-meta-row"><span>New Rate:</span><b>${rateDrop.toFixed(1)}%</b></div>
        <div class="whatif-meta-row"><span>Total Interest:</span><b>${fmtC(simRate.totInt)}</b></div>
      </div>
      <div class="whatif-savings-chip">⚡ Saves ${fmtC(savedRateInt)} Interest</div>
    </div>

    <div class="whatif-col">
      <div class="whatif-tag">Cut Tenure (${cutLabel})</div>
      <div class="whatif-emi">${fmt(simTenure.emi)}</div>
      <div class="whatif-emi-lbl">+${fmt(simTenure.emi - baselineEmi)}/mo higher</div>
      <div class="whatif-meta">
        <div class="whatif-meta-row"><span>New Tenure:</span><b>${newTenureLabel}</b></div>
        <div class="whatif-meta-row"><span>Total Interest:</span><b>${fmtC(simTenure.totInt)}</b></div>
      </div>
      <div class="whatif-savings-chip">🔥 Saves ${fmtC(savedTenureInt)} Interest</div>
    </div>

    <div class="whatif-col highlight">
      <div class="whatif-tag">+${fmt(extraPmt)} / Month</div>
      <div class="whatif-emi">${fmt(baselineEmi + extraPmt)}</div>
      <div class="whatif-emi-lbl">Total Monthly Outflow</div>
      <div class="whatif-meta">
        <div class="whatif-meta-row"><span>Finishes:</span><b>${savedPrepayYears} yrs early</b></div>
        <div class="whatif-meta-row"><span>Total Interest:</span><b>${fmtC(prepayTotalInt)}</b></div>
      </div>
      <div class="whatif-savings-chip">🚀 Saves ${fmtC(savedPrepayInt)} Interest</div>
    </div>
  `;
}

// ─── 7. AMORTIZATION CANVAS CHART VISUALIZER & SCRUBBER ───
window._lastYearlyAmortData = null;

function drawRoundedTopRect(ctx, x, y, w, h, r) {
  if (h <= 0 || w <= 0) return;
  const rad = Math.min(r, w / 2, h);
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.fill();
}

function drawAmortizationChart(yearlyData, activeIndex = null) {
  const canvas = document.getElementById('amort-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = rect.width || 760;
  const height = 230;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);

  ctx.clearRect(0, 0, width, height);
  if (!yearlyData || yearlyData.length === 0) return;

  const padding = { top: 22, right: 24, bottom: 28, left: 54 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  let maxBarSum = 0;
  let maxBal = 0;
  yearlyData.forEach(d => {
    const sum = (d.principal || 0) + (d.interest || 0);
    if (sum > maxBarSum) maxBarSum = sum;
    if (d.balance > maxBal) maxBal = d.balance;
  });
  if (maxBarSum <= 0) maxBarSum = 1;
  if (maxBal <= 0) maxBal = maxBarSum;

  const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
  const textColor = isDark ? '#8b9cc4' : '#4a5878';
  const sym = currentCurrency.symbol === 'AED' ? 'AED ' : currentCurrency.symbol;

  // Horizontal Grid Lines
  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1;
  ctx.font = '10px Inter, sans-serif';
  ctx.fillStyle = textColor;
  ctx.textAlign = 'right';

  for (let i = 0; i <= 3; i++) {
    const y = padding.top + (chartH / 3) * i;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();

    const val = maxBarSum * (1 - i / 3);
    ctx.fillText(fmtShort(val), padding.left - 8, y + 3);
  }

  // Stacked Bars (Principal + Interest)
  const count = yearlyData.length;
  const barWidth = Math.max(4, Math.min(26, (chartW / count) * 0.65));
  const step = chartW / count;
  const maxTicks = Math.max(4, Math.floor(chartW / 38));
  const tickStep = Math.max(1, Math.ceil(count / maxTicks));
  let lastLabelX = -Infinity;

  yearlyData.forEach((d, i) => {
    const x = padding.left + i * step + (step - barWidth) / 2;
    const pHeight = ((d.principal || 0) / maxBarSum) * chartH;
    const iHeight = ((d.interest || 0) / maxBarSum) * chartH;
    const yBase = padding.top + chartH;

    // Principal (Green)
    const pGrad = ctx.createLinearGradient(0, yBase - pHeight, 0, yBase);
    pGrad.addColorStop(0, '#00e5a0');
    pGrad.addColorStop(1, '#009966');
    ctx.fillStyle = pGrad;
    if (iHeight < 1) {
      drawRoundedTopRect(ctx, x, yBase - pHeight, barWidth, pHeight, 4);
    } else {
      ctx.beginPath();
      ctx.rect(x, yBase - pHeight, barWidth, pHeight);
      ctx.fill();
    }

    // Interest (Red)
    const iGrad = ctx.createLinearGradient(0, yBase - pHeight - iHeight, 0, yBase - pHeight);
    iGrad.addColorStop(0, '#ff5f6d');
    iGrad.addColorStop(1, '#d93848');
    ctx.fillStyle = iGrad;
    drawRoundedTopRect(ctx, x, yBase - pHeight - iHeight, barWidth, iHeight, 4);

    // Year Label (prevent adjacent collision near final year)
    const labelX = x + barWidth / 2;
    const isLast = i === count - 1;
    const nextIsLastAndClose = !isLast && (count - 1 - i) * step < 30;
    if ((i % tickStep === 0 && !nextIsLastAndClose && (labelX - lastLabelX) >= 28) || (isLast && (labelX - lastLabelX) >= 24)) {
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.fillText('Y' + d.year, labelX, yBase + 16);
      lastLabelX = labelX;
    }
  });

  // Balance Curve (Cyan line)
  ctx.beginPath();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.5;

  yearlyData.forEach((d, i) => {
    const x = padding.left + i * step + step / 2;
    const y = padding.top + chartH - (d.balance / maxBal) * chartH;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();

  // Vertical Scrub hairline & glowing highlight
  if (activeIndex !== null && activeIndex >= 0 && activeIndex < count) {
    const d = yearlyData[activeIndex];
    const ax = padding.left + activeIndex * step + step / 2;
    const ay = padding.top + chartH - (d.balance / maxBal) * chartH;

    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(ax, padding.top);
    ctx.lineTo(ax, padding.top + chartH);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(ax, ay, 8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(ax, ay, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(ax, ay, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
}

// ─── 8. SIP WEALTH CANVAS CHART VISUALIZER & SCRUBBER ───
window._lastSipChartData = null;

function drawSipChart(sipData, activeIndex = null) {
  const canvas = document.getElementById('sip-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const width = rect.width || 760;
  const height = 230;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);

  ctx.clearRect(0, 0, width, height);
  if (!sipData || sipData.length === 0) return;

  const padding = { top: 22, right: 24, bottom: 28, left: 54 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  let maxVal = 0;
  sipData.forEach(d => {
    if (d.val > maxVal) maxVal = d.val;
  });
  if (maxVal <= 0) maxVal = 1;

  const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
  const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)';
  const textColor = isDark ? '#8b9cc4' : '#4a5878';
  const sym = currentCurrency.symbol === 'AED' ? 'AED ' : currentCurrency.symbol;

  ctx.strokeStyle = gridColor;
  ctx.lineWidth = 1;
  ctx.font = '10px Inter, sans-serif';
  ctx.fillStyle = textColor;
  ctx.textAlign = 'right';

  for (let i = 0; i <= 3; i++) {
    const y = padding.top + (chartH / 3) * i;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();

    const val = maxVal * (1 - i / 3);
    ctx.fillText(fmtShort(val), padding.left - 8, y + 3);
  }

  const count = sipData.length;
  const barWidth = Math.max(4, Math.min(26, (chartW / count) * 0.65));
  const step = chartW / count;
  const maxTicks = Math.max(4, Math.floor(chartW / 38));
  const tickStep = Math.max(1, Math.ceil(count / maxTicks));
  let lastLabelX = -Infinity;

  sipData.forEach((d, i) => {
    const x = padding.left + i * step + (step - barWidth) / 2;
    const invHeight = ((d.invested || 0) / maxVal) * chartH;
    const gainHeight = ((d.gains || 0) / maxVal) * chartH;
    const yBase = padding.top + chartH;

    // Invested (Green)
    const pGrad = ctx.createLinearGradient(0, yBase - invHeight, 0, yBase);
    pGrad.addColorStop(0, '#00e5a0');
    pGrad.addColorStop(1, '#009966');
    ctx.fillStyle = pGrad;
    if (gainHeight < 1) {
      drawRoundedTopRect(ctx, x, yBase - invHeight, barWidth, invHeight, 4);
    } else {
      ctx.beginPath();
      ctx.rect(x, yBase - invHeight, barWidth, invHeight);
      ctx.fill();
    }

    // Gains (Red/Pink)
    const iGrad = ctx.createLinearGradient(0, yBase - invHeight - gainHeight, 0, yBase - invHeight);
    iGrad.addColorStop(0, '#ff5f6d');
    iGrad.addColorStop(1, '#d93848');
    ctx.fillStyle = iGrad;
    drawRoundedTopRect(ctx, x, yBase - invHeight - gainHeight, barWidth, gainHeight, 4);

    const labelX = x + barWidth / 2;
    const isLast = i === count - 1;
    const nextIsLastAndClose = !isLast && (count - 1 - i) * step < 30;
    if ((i % tickStep === 0 && !nextIsLastAndClose && (labelX - lastLabelX) >= 28) || (isLast && (labelX - lastLabelX) >= 24)) {
      ctx.fillStyle = textColor;
      ctx.textAlign = 'center';
      ctx.fillText('Y' + d.year, labelX, yBase + 16);
      lastLabelX = labelX;
    }
  });

  // Vertical Scrub hairline & glowing highlight
  if (activeIndex !== null && activeIndex >= 0 && activeIndex < count) {
    const d = sipData[activeIndex];
    const ax = padding.left + activeIndex * step + step / 2;
    const ay = padding.top + chartH - ((d.val || 0) / maxVal) * chartH;

    ctx.save();
    ctx.strokeStyle = 'rgba(0, 229, 160, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(ax, padding.top);
    ctx.lineTo(ax, padding.top + chartH);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(ax, ay, 8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 229, 160, 0.25)';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(ax, ay, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#00e5a0';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(ax, ay, 2, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  }
}

// ─── CANVAS CHART SCRUBBING ENGINE ───
function attachChartScrubber(canvasId, tooltipId, getData, drawFn, getTooltipHtml) {
  const canvas = document.getElementById(canvasId);
  const tooltip = document.getElementById(tooltipId);
  if (!canvas || !tooltip || canvas.dataset.scrubberBound === '1') return;
  canvas.dataset.scrubberBound = '1';

  function handleScrub(e) {
    const data = getData();
    if (!data || data.length === 0) return;
    const rect = canvas.getBoundingClientRect();
    const clientX = (e.touches && e.touches.length > 0) ? e.touches[0].clientX : e.clientX;
    if (clientX === undefined) return;
    const x = clientX - rect.left;
    const padding = { left: 54, right: 24 };
    const chartW = rect.width - padding.left - padding.right;
    if (chartW <= 0) return;
    const count = data.length;
    const step = chartW / count;

    if (x < padding.left || x > rect.width - padding.right) {
      tooltip.classList.remove('visible');
      drawFn(data);
      return;
    }

    const idx = Math.min(count - 1, Math.max(0, Math.floor((x - padding.left) / step)));
    drawFn(data, idx);

    tooltip.innerHTML = getTooltipHtml(data[idx]);
    tooltip.classList.add('visible');
    const tipX = padding.left + idx * step + step / 2;
    const halfW = (tooltip.offsetWidth || 140) / 2;
    const minLeft = halfW + 8;
    const maxLeft = Math.max(minLeft, rect.width - halfW - 8);
    tooltip.style.left = `${Math.max(minLeft, Math.min(maxLeft, tipX))}px`;
  }

  function handleLeave() {
    tooltip.classList.remove('visible');
    const data = getData();
    if (data) drawFn(data);
  }

  canvas.addEventListener('mousemove', handleScrub);
  canvas.addEventListener('mouseleave', handleLeave);
  canvas.addEventListener('touchstart', handleScrub, { passive: true });
  canvas.addEventListener('touchmove', handleScrub, { passive: true });
  canvas.addEventListener('touchend', handleLeave, { passive: true });
  canvas.addEventListener('touchcancel', handleLeave, { passive: true });
}

function initChartScrubbing() {
  attachChartScrubber('amort-chart', 'amort-chart-tooltip', () => window._lastYearlyAmortData, drawAmortizationChart, (d) => {
    return `
      <div class="scrub-tt-year">Year ${d.year}</div>
      <div class="scrub-tt-row"><span style="color:#38bdf8">Balance:</span><span class="scrub-tt-val">${fmt(d.balance)}</span></div>
      <div class="scrub-tt-row"><span style="color:var(--green)">Principal:</span><span class="scrub-tt-val">${fmt(d.principal)}</span></div>
      <div class="scrub-tt-row"><span style="color:var(--red)">Interest:</span><span class="scrub-tt-val">${fmt(d.interest)}</span></div>
    `;
  });

  attachChartScrubber('sip-chart', 'sip-chart-tooltip', () => window._lastSipChartData, drawSipChart, (d) => {
    return `
      <div class="scrub-tt-year">Year ${d.year}</div>
      <div class="scrub-tt-row"><span style="color:var(--green)">Portfolio:</span><span class="scrub-tt-val">${fmt(d.val)}</span></div>
      <div class="scrub-tt-row"><span style="color:var(--blue)">Deposited:</span><span class="scrub-tt-val">${fmt(d.invested)}</span></div>
      <div class="scrub-tt-row"><span style="color:var(--red)">Gains:</span><span class="scrub-tt-val">${fmt(d.gains)}</span></div>
    `;
  });
}

// ─── SMART FINANCIAL INSIGHT ENGINE ───
function updateEmiInsight(P, r, n, emi, totalInt, hasPrepay, savedInt, savedMonths) {
  const el = document.getElementById('emi-insight-text');
  if (!el) return;

  if (hasPrepay && savedMonths > 0) {
    const savedY = (savedMonths / 12).toFixed(1);
    el.innerHTML = `<strong>Prepayment Advantage:</strong> Your extra payments retire this debt <span class="h-green">${savedY} years early</span> and eliminate <span class="h-green">${fmt(savedInt)}</span> in pure interest burden!`;
  } else {
    const extra5Pct = Math.max(100, Math.round(emi * 0.05));
    let simMonths = 0, simTotalInt = 0, simBal = P;
    while (simMonths < n && simBal > 0.01) {
      simMonths++;
      const ip = simBal * r;
      simTotalInt += ip;
      const pp = Math.min((emi + extra5Pct) - ip, simBal);
      if (pp <= 0) break;
      simBal -= pp;
    }
    const simSavedInt = Math.max(0, totalInt - simTotalInt);
    const simSavedY = ((n - simMonths) / 12).toFixed(1);
    el.innerHTML = `<strong>Smart Pro-Tip:</strong> Paying just 5% extra (<span class="h-green">${fmt(extra5Pct)}/mo</span>) would finish this loan <span class="h-green">~${simSavedY} years earlier</span> and save <span class="h-green">~${fmt(simSavedInt)}</span> in interest!`;
  }
}

function updateSipInsight(inv, ret, corpus, yr, su) {
  const el = document.getElementById('sip-insight-text');
  if (!el) return;
  const mul = inv > 0 ? (corpus / inv).toFixed(2) : '1.0';
  el.innerHTML = `<strong>Wealth Compounder:</strong> Over <span class="h-blue">${yr} years</span>${su > 0 ? ' with a <strong>' + su + '% annual step-up</strong>' : ''}, your deposited capital of ${fmt(inv)} compounds into <span class="h-green">${fmt(corpus)}</span> (<span class="h-green">${mul}x</span> multiplier), generating <span class="h-green">${fmt(ret)}</span> purely from compounding returns!`;
}

function updateBtInsight(netSavings, paybackMonths, r1, r2) {
  const el = document.getElementById('bt-insight-text');
  if (!el) return;
  if (netSavings > 0) {
    el.innerHTML = `<strong>Refinance Verdict:</strong> Lowering your interest rate from ${r1}% to <span class="h-green">${r2}%</span> saves you a net <span class="h-green">${fmt(netSavings)}</span> after all fees, with a break-even payback period of just <span class="h-blue">${paybackMonths} months</span>!`;
  } else {
    el.innerHTML = `<strong>Refinance Verdict:</strong> Switching fees outweigh the rate reduction at current parameters. Staying with your current lender is more cost-effective.`;
  }
}

function updateTuInsight(res1, res2, res3) {
  const el = document.getElementById('tu-insight-text');
  if (!el || !res1 || !res2 || !res3) return;
  const scenarios = [
    { name: 'Consolidated Merge (Scenario 1)', int: res1.totalInterest, emi: res1.mergedEMI },
    { name: 'Separate Tranches (Scenario 2)', int: res2.totalInterest, emi: res2.combinedEMI },
    { name: 'Keep Same EMI (Scenario 3)', int: res3.totalInterest, emi: res3.targetEMI }
  ];
  scenarios.sort((a, b) => a.int - b.int);
  const best = scenarios[0];
  const worst = scenarios[scenarios.length - 1];
  const diffSavings = Math.max(0, worst.int - best.int);

  el.innerHTML = `<strong>Recommended Strategy:</strong> <span class="h-green">${best.name}</span> delivers the lowest lifetime interest (<span class="h-green">${fmt(best.int)}</span>), saving you <span class="h-green">${fmt(diffSavings)}</span> compared to other options!`;
}

// ─── 9. SHARE CALCULATION AS IMAGE (CANVAS HD) ───
function shareAsImage(type = 'emi') {
  triggerHaptic('medium');
  if (type === 'current') {
    const activeTab = document.querySelector('.tabbar-item.active')?.dataset.tab || 'emi';
    type = activeTab === 'sip' ? 'sip' : 'emi';
  }
  const isEmi = type !== 'sip';

  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 630;
  const ctx = canvas.getContext('2d');

  // Background Gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 1200, 630);
  bgGrad.addColorStop(0, '#060e1e');
  bgGrad.addColorStop(0.5, '#0a162b');
  bgGrad.addColorStop(1, '#050c18');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1200, 630);

  // Radial Glows
  const radial1 = ctx.createRadialGradient(250, 150, 20, 250, 150, 350);
  radial1.addColorStop(0, 'rgba(0, 229, 160, 0.12)');
  radial1.addColorStop(1, 'transparent');
  ctx.fillStyle = radial1;
  ctx.fillRect(0, 0, 1200, 630);

  const radial2 = ctx.createRadialGradient(950, 480, 20, 950, 480, 400);
  radial2.addColorStop(0, 'rgba(59, 158, 255, 0.08)');
  radial2.addColorStop(1, 'transparent');
  ctx.fillStyle = radial2;
  ctx.fillRect(0, 0, 1200, 630);

  // Border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, 1160, 590);

  // Brand Header
  ctx.fillStyle = '#00e5a0';
  ctx.font = '800 20px Inter, sans-serif';
  ctx.fillText('⚡ EMI & FINANCE CALCULATOR', 60, 75);

  const loanTitleMap = { home: 'Home Loan EMI Breakdown', car: 'Car Loan EMI Breakdown', personal: 'Personal Loan EMI Breakdown' };
  const emiCardTitle = loanTitleMap[typeof currentLoanType !== 'undefined' ? currentLoanType : 'home'] || 'Loan EMI Breakdown';

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 38px Inter, sans-serif';
  ctx.fillText(isEmi ? emiCardTitle : 'SIP Wealth Growth Report', 60, 125);

  if (isEmi) {
    const emi = document.getElementById('e-emi')?.textContent || fmt(0);
    const p = document.getElementById('e-p')?.textContent || fmt(0);
    const totalInt = document.getElementById('e-int')?.textContent || fmt(0);
    const tot = document.getElementById('e-tot')?.textContent || fmt(0);
    const rate = (document.getElementById('er-i')?.value || '8.5') + '%';
    const yrs = (document.getElementById('eyr-i')?.value || '20') + ' Years';

    // Hero Monthly EMI Card
    ctx.fillStyle = 'rgba(0, 229, 160, 0.08)';
    ctx.strokeStyle = 'rgba(0, 229, 160, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.rect(60, 160, 500, 160);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#8b9cc4';
    ctx.font = '700 16px Inter, sans-serif';
    ctx.fillText('MONTHLY EMI (OUTFLOW)', 90, 205);

    ctx.fillStyle = '#00e5a0';
    ctx.font = '900 56px Inter, sans-serif';
    ctx.fillText(emi, 90, 275, 440);

    const stats = [
      { label: 'Principal Loan Amount', val: p, color: '#38bdf8' },
      { label: 'Total Interest Payable', val: totalInt, color: '#ff5f6d' },
      { label: 'Total Repayment Amount', val: tot, color: '#ffffff' },
      { label: 'Loan Terms', val: `${rate} @ ${yrs}`, color: '#ffb930' }
    ];

    stats.forEach((s, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 590 + col * 270;
      const y = 160 + row * 82;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.rect(x, y, 250, 72);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#8b9cc4';
      ctx.font = '600 13px Inter, sans-serif';
      ctx.fillText(s.label, x + 18, y + 28);

      ctx.fillStyle = s.color;
      ctx.font = '800 22px Inter, sans-serif';
      ctx.fillText(s.val, x + 18, y + 56, 214);
    });

    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fillRect(60, 360, 1080, 180);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.strokeRect(60, 360, 1080, 180);

    ctx.fillStyle = '#f0f4ff';
    ctx.font = '700 20px Inter, sans-serif';
    ctx.fillText('Financial Assessment Summary', 90, 405);

    ctx.fillStyle = '#8b9cc4';
    ctx.font = '500 15px Inter, sans-serif';
    ctx.fillText('• Recommended Net Monthly Income: ' + (document.getElementById('afford-rec-salary')?.textContent || '—'), 90, 445);
    const showTaxLine = currentLoanType === 'home' && currentCurrency.code === 'INR';
    ctx.fillText(showTaxLine
      ? '• First Year Est. Tax Deductions: ' + (document.getElementById('tax-total-savings')?.textContent || '—')
      : '• Currency & System: ' + `${currentCurrency.code} (${currentCurrency.name})`, 90, 475);
    ctx.fillText('• Calculated on: ' + new Date().toLocaleDateString(currentCurrency.locale, { day: 'numeric', month: 'short', year: 'numeric' }), 90, 505);

  } else {
    const sTot = document.getElementById('s-tot')?.textContent || fmt(0);
    const sInv = document.getElementById('s-inv')?.textContent || fmt(0);
    const sRet = document.getElementById('s-ret')?.textContent || fmt(0);
    const sMul = document.getElementById('s-mul')?.textContent || '0.00x';
    const sMon = fmt(document.getElementById('sa-i')?.value || 10000);
    const sRate = (document.getElementById('sr-i')?.value || '12') + '% p.a.';
    const sTenure = (document.getElementById('st-i')?.value || '15') + ' Yrs';

    ctx.fillStyle = 'rgba(0, 229, 160, 0.08)';
    ctx.strokeStyle = 'rgba(0, 229, 160, 0.4)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.rect(60, 160, 500, 160);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#8b9cc4';
    ctx.font = '700 16px Inter, sans-serif';
    ctx.fillText('ESTIMATED MATURITY WEALTH', 90, 205);

    ctx.fillStyle = '#00e5a0';
    ctx.font = '900 56px Inter, sans-serif';
    ctx.fillText(sTot, 90, 275, 440);

    const stats = [
      { label: 'Total Invested Amount', val: sInv, color: '#38bdf8' },
      { label: 'Accrued Capital Gains', val: sRet, color: '#00e5a0' },
      { label: 'Wealth Multiplier', val: sMul, color: '#ffb930' },
      { label: 'SIP Plan', val: `${sMon}/mo • ${sRate}`, color: '#ffffff' }
    ];

    stats.forEach((s, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 590 + col * 270;
      const y = 160 + row * 82;

      ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.beginPath();
      ctx.rect(x, y, 250, 72);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#8b9cc4';
      ctx.font = '600 13px Inter, sans-serif';
      ctx.fillText(s.label, x + 18, y + 28);

      ctx.fillStyle = s.color;
      ctx.font = '800 22px Inter, sans-serif';
      ctx.fillText(s.val, x + 18, y + 56, 214);
    });

    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.fillRect(60, 360, 1080, 180);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.strokeRect(60, 360, 1080, 180);

    ctx.fillStyle = '#f0f4ff';
    ctx.font = '700 20px Inter, sans-serif';
    ctx.fillText('Wealth Compounding Insights', 90, 405);

    ctx.fillStyle = '#8b9cc4';
    ctx.font = '500 15px Inter, sans-serif';
    ctx.fillText('• Duration: ' + sTenure + ' of disciplined monthly investing', 90, 445);
    ctx.fillText('• Power of Compounding: Gains represent ' + (document.getElementById('s-gain-pct')?.textContent || '—') + ' of final portfolio', 90, 475);
    ctx.fillText('• Generated on: ' + new Date().toLocaleDateString(currentCurrency.locale, { day: 'numeric', month: 'short', year: 'numeric' }), 90, 505);
  }

  ctx.fillStyle = '#4a5780';
  ctx.font = '500 14px Inter, sans-serif';
  ctx.fillText('Created with Smart EMI & Finance Calculator PWA', 60, 580);

  canvas.toBlob(blob => {
    if (!blob) return;
    const fileName = isEmi ? 'emi-breakdown-report.png' : 'sip-wealth-report.png';
    const file = new File([blob], fileName, { type: 'image/png' });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({
        files: [file],
        title: isEmi ? 'Loan EMI Breakdown' : 'SIP Wealth Report',
        text: 'Check out my calculation from EMI & Finance Calculator'
      }).catch(err => {
        if (err.name !== 'AbortError') downloadBlob(blob, fileName);
      });
    } else {
      downloadBlob(blob, fileName);
    }
  }, 'image/png');
}

function downloadBlob(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Image downloaded!');
}

// ─── 10. SWIPE GESTURES FOR MOBILE TABS ───
function initSwipeGestures() {
  const tabs = ['emi', 'sip', 'compare-loan', 'investments', 'avg'];
  let startX = 0, startY = 0, startTime = 0;

  document.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) return;
    const target = e.target;
    if (target.closest('input[type=range], input, textarea, .tbl-scroll, .chart-canvas-wrap, .quick-presets, .chip-row, .subnav-pills, .fee-type-toggle, .toggle-pill, .buy-row')) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    startTime = Date.now();
  }, { passive: true });

  document.addEventListener('touchend', e => {
    if (!startX || !startTime) return;
    const endX = e.changedTouches[0].clientX;
    const endY = e.changedTouches[0].clientY;
    const deltaX = endX - startX;
    const deltaY = endY - startY;
    const elapsed = Date.now() - startTime;

    startX = 0;
    startY = 0;
    startTime = 0;

    if (Math.abs(deltaX) > 60 && Math.abs(deltaY) < 45 && elapsed < 450) {
      const currentActive = document.querySelector('.tabbar-item.active')?.dataset.tab || 'emi';
      const currentIndex = tabs.indexOf(currentActive);
      if (currentIndex === -1) return;

      if (deltaX < 0 && currentIndex < tabs.length - 1) {
        triggerHaptic('light');
        switchTab(tabs[currentIndex + 1]);
      } else if (deltaX > 0 && currentIndex > 0) {
        triggerHaptic('light');
        switchTab(tabs[currentIndex - 1]);
      }
    }
  }, { passive: true });
}

// Tab Switching (Synchronizes desktop tabs and mobile bottom bar)
function switchTab(tabId) {
  if (!tabId) return;
  // Mobile tabs
  document.querySelectorAll('.tabbar-item').forEach(el => {
    const isActive = el.dataset.tab === tabId;
    el.classList.toggle('active', isActive);
    el.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });
  // Desktop tabs
  document.querySelectorAll('.nav-tab-btn').forEach(el => {
    const isActive = el.dataset.tab === tabId;
    el.classList.toggle('active', isActive);
    el.setAttribute('aria-selected', isActive ? 'true' : 'false');
  });
  // Panels
  document.querySelectorAll('.calc-panel').forEach(el => {
    el.classList.toggle('active', el.id === 'tab-' + tabId);
  });

  if (tabId === 'compare-loan') {
    if (currentLoansSub === 'refinance') calcBalanceTransfer();
    else if (currentLoansSub === 'topup') calcTopUp();
    else cmpLoan();
  }
  if (tabId === 'investments') {
    if (currentInvestSub === 'lumpsum') cl();
    else if (currentInvestSub === 'fd') cf();
    else if (currentInvestSub === 'rd') cr();
    else cmp();
  }
  if (tabId === 'avg') calcAvg();

  // Re-sync and position all sliders inside the newly visible panel
  const activePanel = document.getElementById('tab-' + tabId);
  if (activePanel) {
    (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : setTimeout)(() => {
      activePanel.querySelectorAll('input[type=range]').forEach(sl => updateSliderFill(sl));
    });
  }

  // Redraw canvas charts after panel becomes visible
  if (tabId === 'emi') {
    setTimeout(() => { if (window._lastYearlyAmortData) drawAmortizationChart(window._lastYearlyAmortData); }, 60);
  } else if (tabId === 'sip') {
    setTimeout(() => { if (window._lastSipChartData) drawSipChart(window._lastSipChartData); }, 60);
  }

  // Gentle haptic feedback
  if (!_isRestoring) {
    triggerHaptic('medium');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    savePreferences();
  }
}

document.querySelectorAll('.tabbar-item, .nav-tab-btn').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

// Investment Subnav
let currentInvestSub = 'compare';
function switchInvestSub(type, el) {
  currentInvestSub = type;
  if (el && el.parentElement) {
    el.parentElement.querySelectorAll('.chip').forEach(c => {
      const isAct = c === el;
      c.classList.toggle('active', isAct);
      c.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });
  } else {
    document.querySelectorAll('#tab-investments .subnav-pills .chip').forEach(c => {
      const isMatch = c.dataset.val === type;
      c.classList.toggle('active', isMatch);
      c.setAttribute('aria-selected', isMatch ? 'true' : 'false');
    });
  }
  const cmpEl = document.getElementById('invest-sub-compare');
  const lmpEl = document.getElementById('invest-sub-lumpsum');
  const fdEl = document.getElementById('invest-sub-fd');
  const rdEl = document.getElementById('invest-sub-rd');
  if (cmpEl) cmpEl.style.display = type === 'compare' ? 'block' : 'none';
  if (lmpEl) lmpEl.style.display = type === 'lumpsum' ? 'block' : 'none';
  if (fdEl) fdEl.style.display = type === 'fd' ? 'block' : 'none';
  if (rdEl) rdEl.style.display = type === 'rd' ? 'block' : 'none';
  if (type === 'compare') cmp();
  if (type === 'lumpsum') cl();
  if (type === 'fd') cf();
  if (type === 'rd') cr();

  // Re-sync sliders in the newly visible investment sub-panel
  (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : setTimeout)(() => {
    const activeSub = document.getElementById('invest-sub-' + type);
    if (activeSub) {
      activeSub.querySelectorAll('input[type=range]').forEach(sl => updateSliderFill(sl));
    }
  });

  savePreferences();
}

// Accordion Toggle
function toggleAccordion(id) {
  const acc = document.getElementById(id);
  if (acc) {
    const isAct = acc.classList.toggle('active');
    const hdr = acc.querySelector('.accordion-header');
    if (hdr) hdr.setAttribute('aria-expanded', isAct ? 'true' : 'false');
    savePreferences();
  }
}

// Quick preset helpers
function setLoanAmount(val) {
  document.getElementById('ep-i').value = val;
  const sl = document.getElementById('ep-s');
  if (sl) { sl.value = val; updateSliderFill(sl); }
  ce();
  savePreferences();
}
function setLoanRate(val) {
  document.getElementById('er-i').value = val;
  const sl = document.getElementById('er-s');
  if (sl) { sl.value = val; updateSliderFill(sl); }
  ce();
  savePreferences();
}
function setLoanTenure(yrs) {
  document.getElementById('eyr-i').value = yrs;
  document.getElementById('emo-i').value = 0;
  const sly = document.getElementById('eyr-s');
  const slm = document.getElementById('emo-s');
  if (sly) { sly.value = yrs; updateSliderFill(sly); }
  if (slm) { slm.value = 0; updateSliderFill(slm); }
  ce();
  savePreferences();
}

function setSipMonthly(val) {
  document.getElementById('sa-i').value = val;
  const sl = document.getElementById('sa-s');
  if (sl) { sl.value = val; updateSliderFill(sl); }
  cs();
  savePreferences();
}
function setSipRate(val) {
  document.getElementById('sr-i').value = val;
  const sl = document.getElementById('sr-s');
  if (sl) { sl.value = val; updateSliderFill(sl); }
  cs();
  savePreferences();
}
function setSipTenure(val) {
  document.getElementById('st-i').value = val;
  const sl = document.getElementById('st-s');
  if (sl) { sl.value = val; updateSliderFill(sl); }
  cs();
  savePreferences();
}

// ─── EMI CALCULATOR WITH PREPAYMENT SIMULATION ───
let emiMode = 'yr';
function setEmiMode(m, el) {
  el.closest('.toggle-pill').querySelectorAll('.pill-btn').forEach(b => {
    const isAct = b === el;
    b.classList.toggle('active', isAct);
    b.setAttribute('aria-selected', isAct ? 'true' : 'false');
  });
  emiMode = m;
  ce();
  savePreferences();
}

const loanPresets = {
  home: { r: 8.5, yr: 20, mo: 0 },
  car: { r: 9.0, yr: 7, mo: 0 },
  personal: { r: 14.0, yr: 5, mo: 0 }
};

let currentLoanType = 'home';
let currentTaxSlab = 30; // 10%, 20%, 30%
function setLoan(type, el) {
  currentLoanType = type;
  document.querySelectorAll('#tab-emi .chip-row .chip').forEach(b => b.classList.remove('active'));
  if (el) el.classList.add('active');
  const p = loanPresets[type];
  if (p) {
    document.getElementById('er-i').value = p.r;
    document.getElementById('eyr-i').value = p.yr;
    document.getElementById('emo-i').value = p.mo;
    const erS = document.getElementById('er-s');
    const yrS = document.getElementById('eyr-s');
    const moS = document.getElementById('emo-s');
    if (erS) { erS.value = p.r; updateSliderFill(erS); }
    if (yrS) { yrS.value = p.yr; updateSliderFill(yrS); }
    if (moS) { moS.value = p.mo; updateSliderFill(moS); }
  }
  ce();
  if (typeof updateTaxBenefits === 'function') updateTaxBenefits();
  savePreferences();
}

function calculateEMI() {
  const rawP = document.getElementById('ep-i') ? +document.getElementById('ep-i').value : +document.getElementById('ep-s').value;
  const rawRate = document.getElementById('er-i') ? +document.getElementById('er-i').value : +document.getElementById('er-s').value;
  const rawYr = document.getElementById('eyr-i') ? +document.getElementById('eyr-i').value : +document.getElementById('eyr-s').value;
  const rawMo = document.getElementById('emo-i') ? +document.getElementById('emo-i').value : +document.getElementById('emo-s').value;

  const P = Math.min(Math.max(rawP, 1000), 100000000);
  const annualRate = Math.min(Math.max(rawRate, 0.1), 30);
  const yr = Math.min(Math.max(rawYr, 0), 40);
  const mo = Math.min(Math.max(rawMo, 0), 11);
  const r = annualRate / 100 / 12;
  const n = yr * 12 + mo;

  const extraMonthly = Math.max(0, parseFloat(document.getElementById('prepay-monthly')?.value) || 0);
  const extraYearly = Math.max(0, parseFloat(document.getElementById('prepay-yearly')?.value) || 0);

  if (isNaN(P) || P < 100 || isNaN(n) || n <= 0 || isNaN(r) || r < 0) {
    document.getElementById('e-emi').textContent = fmt(0);
    document.getElementById('e-p').textContent = fmt(0);
    document.getElementById('e-int').textContent = fmt(0);
    document.getElementById('e-tot').textContent = fmt(0);
    document.getElementById('e-int-pct').textContent = '0%';
    document.getElementById('ei-pct-lbl').textContent = '0%';
    document.getElementById('ep-pct-lbl').textContent = '100%';
    updateDonut('ep-arc', 'ei-arc', 0, 0);
    document.getElementById('e-tbody').innerHTML = '';
    const prepayBox = document.getElementById('prepay-summary');
    if (prepayBox) prepayBox.style.display = 'none';
    window._lastYearlyAmortData = [];
    drawAmortizationChart([]);
    updateFloatingPill(0);
    updateAffordability(0);
    const whatifGrid = document.getElementById('whatif-grid');
    if (whatifGrid) whatifGrid.innerHTML = '<div style="color:var(--text3);font-size:0.84rem;grid-column:1/-1;text-align:center;padding:12px">Enter a valid loan tenure (at least 1 month) to view What-If scenarios.</div>';
    if (typeof updateTaxBenefits === 'function') updateTaxBenefits();
    syncActivePresetChips();
    return;
  }

  let emi, tot, totalInt;
  if (r === 0) {
    emi = P / n;
    tot = P;
    totalInt = 0;
  } else {
    const pow = Math.pow(1 + r, n);
    emi = P * r * pow / (pow - 1);
    tot = emi * n;
    totalInt = tot - P;
  }

  animateNumber('e-emi', emi);
  animateNumber('e-p', P);
  animateNumber('e-int', totalInt);
  animateNumber('e-tot', tot);

  updateFloatingPill(emi);
  updateAffordability(emi);
  updateWhatIfScenarios(P, annualRate, n, emi, totalInt);

  const intPct = tot > 0 ? ((totalInt / tot) * 100).toFixed(0) : 0;
  const prnPct = 100 - intPct;
  document.getElementById('e-int-pct').textContent = intPct + '%';
  document.getElementById('ei-pct-lbl').textContent = intPct + '%';
  document.getElementById('ep-pct-lbl').textContent = prnPct + '%';

  updateDonut('ep-arc', 'ei-arc', P, Math.max(totalInt, 0));

  // Prepayment simulation vs Standard
  let actualMonths = 0;
  let actualTotalInt = 0;
  let hasPrepay = extraMonthly > 0 || extraYearly > 0;

  let simBal = P;
  for (let m = 1; m <= n * 2; m++) {
    if (simBal <= 0.01) break;
    actualMonths++;
    const ip = simBal * r;
    actualTotalInt += ip;
    let payment = emi + extraMonthly;
    if (m % 12 === 0) payment += extraYearly;
    const pp = Math.min(payment - ip, simBal);
    if (pp <= 0) break; // Guard against negative amortization infinite loops
    simBal -= pp;
  }

  const prepayBox = document.getElementById('prepay-summary');
  if (hasPrepay && actualMonths < n) {
    prepayBox.style.display = 'grid';
    const savedInt = Math.max(0, totalInt - actualTotalInt);
    const savedMonths = Math.max(0, n - actualMonths);
    const savedY = Math.floor(savedMonths / 12);
    const savedM = savedMonths % 12;
    let timeStr = '';
    if (savedY > 0) timeStr += `${savedY} yr${savedY > 1 ? 's' : ''} `;
    if (savedM > 0) timeStr += `${savedM} mo${savedM > 1 ? 's' : ''}`;

    document.getElementById('prepay-saved-int').textContent = fmt(savedInt);
    document.getElementById('prepay-saved-time').textContent = timeStr || 'Same';
  } else {
    prepayBox.style.display = 'none';
  }

  const savedIntAmt = (hasPrepay && actualMonths < n) ? Math.max(0, totalInt - actualTotalInt) : 0;
  const savedMonthsAmt = (hasPrepay && actualMonths < n) ? Math.max(0, n - actualMonths) : 0;
  updateEmiInsight(P, r, n, emi, totalInt, hasPrepay, savedIntAmt, savedMonthsAmt);

  // Pre-calculate yearly data for the Amortization Chart
  const yearlyChartData = [];
  let chartBal = P;
  let chartMonth = 0;
  let cy = 1;
  while (chartMonth < n && chartBal > 0.01) {
    let cyp = 0, cyi = 0;
    for (let cm = 0; cm < 12; cm++) {
      if (chartBal <= 0.01) break;
      chartMonth++;
      const ip = chartBal * r;
      let pmt = emi + extraMonthly;
      if (chartMonth % 12 === 0) pmt += extraYearly;
      const pp = Math.min(pmt - ip, chartBal);
      if (pp <= 0) break;
      cyi += ip;
      cyp += pp;
      chartBal -= pp;
    }
    yearlyChartData.push({ year: cy, principal: cyp, interest: cyi, balance: Math.max(0, chartBal) });
    cy++;
  }
  window._lastYearlyAmortData = yearlyChartData;
  drawAmortizationChart(yearlyChartData);

  // Render Amortization Table
  const tb = document.getElementById('e-tbody');
  tb.innerHTML = '';

  let bal = P;
  let allRowsHtml = '';
  if (emiMode === 'yr') {
    let currMonth = 0;
    let y = 1;
    const baseDate = new Date();
    baseDate.setDate(1);

    while (currMonth < n && bal > 0.01) {
      let yp = 0, yi = 0, yPay = 0;
      let mInYear = 0;
      let monthRowsHtml = '';

      for (let m = 0; m < 12; m++) {
        if (bal <= 0.01) break;
        currMonth++;
        mInYear++;
        const ip = bal * r;
        let pmt = emi + extraMonthly;
        if (currMonth % 12 === 0) pmt += extraYearly;
        const pp = Math.min(pmt - ip, bal);
        if (pp <= 0) break;
        yi += ip;
        yp += pp;
        yPay += (pp + ip);
        bal -= pp;

        const d = new Date(baseDate.getFullYear(), baseDate.getMonth() + currMonth - 1, 1);
        const dStr = d.toLocaleString('default', { month: 'short', year: 'numeric' });
        monthRowsHtml += `<tr class="month-subrow ymonths-group-${y}" style="display:none">
          <td>${dStr}</td>
          <td class="tg">${fmt(pp)}</td>
          <td class="tr">${fmt(ip)}</td>
          <td>${fmt(pp + ip)}</td>
          <td class="tb">${fmt(Math.max(0, bal))}</td>
        </tr>`;
      }

      allRowsHtml += `
        <tr class="year-row" id="yrow-${y}" data-action="toggle-year" data-val="${y}" role="button" tabindex="0" aria-expanded="false" title="Click to view 12 months details">
          <td><span class="expand-chevron">▶</span> Year ${y} <span style="font-size:0.7rem;color:var(--text3)">(${mInYear} mos)</span></td>
          <td class="tg">${fmt(yp)}</td>
          <td class="tr">${fmt(yi)}</td>
          <td>${fmt(yPay)}</td>
          <td class="tb">${fmt(Math.max(0, bal))}</td>
        </tr>
        ${monthRowsHtml}
      `;
      y++;
    }
  } else {
    const baseDate = new Date();
    baseDate.setDate(1);
    for (let m = 1; m <= n; m++) {
      if (bal <= 0.01) break;
      const ip = bal * r;
      let pmt = emi + extraMonthly;
      if (m % 12 === 0) pmt += extraYearly;
      const pp = Math.min(pmt - ip, bal);
      if (pp <= 0) break;
      bal -= pp;
      const d = new Date(baseDate.getFullYear(), baseDate.getMonth() + m - 1, 1);
      const dStr = d.toLocaleString('default', { month: 'short', year: 'numeric' });
      allRowsHtml += `<tr>
        <td>${dStr}</td>
        <td class="tg">${fmt(pp)}</td>
        <td class="tr">${fmt(ip)}</td>
        <td>${fmt(pp + ip)}</td>
        <td class="tb">${fmt(Math.max(0, bal))}</td>
      </tr>`;
    }
  }
  tb.innerHTML = allRowsHtml;
  if (typeof updateTaxBenefits === 'function') updateTaxBenefits();
  updateAmountInWords('ep-i', 'ep-words');
  updateAmountInWords('prepay-monthly', 'prepay-mo-words');
  updateAmountInWords('prepay-yearly', 'prepay-yr-words');
  syncActivePresetChips();
  savePreferences();
}
const ce = calculateEMI;

// ─── SIP CALCULATOR ───
function calculateSIP() {
  const rawM = document.getElementById('sa-i') ? +document.getElementById('sa-i').value : +document.getElementById('sa-s').value;
  const rawR = document.getElementById('sr-i') ? +document.getElementById('sr-i').value : +document.getElementById('sr-s').value;
  const rawYr = document.getElementById('st-i') ? +document.getElementById('st-i').value : +document.getElementById('st-s').value;
  const rawSu = document.getElementById('ss-i') ? +document.getElementById('ss-i').value : +document.getElementById('ss-s').value;

  const M = Math.min(Math.max(rawM, 100), 10000000);
  const r = Math.min(Math.max(rawR, 0.1), 35) / 100 / 12;
  const yr = Math.min(Math.max(rawYr, 1), 40);
  const su = Math.min(Math.max(rawSu, 0), 50) / 100;

  if (isNaN(M) || M <= 0 || isNaN(yr) || yr <= 0 || isNaN(r) || r < 0) {
    document.getElementById('s-tot').textContent = fmt(0);
    document.getElementById('s-inv').textContent = fmt(0);
    document.getElementById('s-ret').textContent = fmt(0);
    document.getElementById('s-mul').textContent = '0.00x';
    document.getElementById('s-gain-pct').textContent = '0%';
    updateDonut('si-arc', 'sr-arc', 0, 0);
    const tb = document.getElementById('s-tbody');
    if (tb) tb.innerHTML = '';
    window._lastSipChartData = [];
    drawSipChart([]);
    return;
  }

  let inv = 0, corpus = 0, monthly = M;
  for (let y = 0; y < yr; y++) {
    for (let m = 0; m < 12; m++) {
      inv += monthly;
      corpus = (corpus + monthly) * (1 + r);
    }
    monthly *= (1 + su);
  }
  const ret = corpus - inv;
  animateNumber('s-tot', corpus, fmtC);
  animateNumber('s-inv', inv);
  animateNumber('s-ret', ret);
  document.getElementById('s-mul').textContent = inv > 0 ? (corpus / inv).toFixed(2) + 'x' : '0.00x';

  const retPct = corpus > 0 ? ((ret / corpus) * 100).toFixed(0) : 0;
  document.getElementById('s-gain-pct').textContent = retPct + '%';
  updateDonut('si-arc', 'sr-arc', inv, Math.max(ret, 0));
  updateSipInsight(inv, ret, corpus, yr, su * 100);

  let ci = 0, val = 0, mon = M;
  const tb = document.getElementById('s-tbody');
  tb.innerHTML = '';
  const sipChartData = [];
  let sipRowsHtml = '';
  for (let y = 1; y <= yr; y++) {
    let yi = 0;
    for (let m = 0; m < 12; m++) {
      yi += mon;
      ci += mon;
      val = (val + mon) * (1 + r);
    }
    mon *= (1 + su);
    sipChartData.push({ year: y, invested: ci, val: val, gains: Math.max(0, val - ci) });
    sipRowsHtml += `<tr>
      <td>Year ${y}</td>
      <td>${fmt(yi)}</td>
      <td>${fmt(ci)}</td>
      <td class="tb">${fmtC(val)}</td>
      <td class="tg">${fmt(val - ci)}</td>
    </tr>`;
  }
  tb.innerHTML = sipRowsHtml;
  window._lastSipChartData = sipChartData;
  drawSipChart(sipChartData);
  updateAmountInWords('sa-i', 'sa-words');
  syncActivePresetChips();
  savePreferences();
}
const cs = calculateSIP;

// ─── FIXED DEPOSIT (FD) ───
let fdc = 4;
function setFDC(n, el) {
  el.closest('.chip-row').querySelectorAll('.chip').forEach(b => b.classList.remove('active'));
  el.classList.add('active');
  fdc = n;
  calculateFD();
  savePreferences();
}

function calculateFD() {
  const rawP = document.getElementById('fp-i') ? +document.getElementById('fp-i').value : +document.getElementById('fp-s').value;
  const rawR = document.getElementById('fr-i') ? +document.getElementById('fr-i').value : +document.getElementById('fr-s').value;
  const rawT = document.getElementById('ft-i') ? +document.getElementById('ft-i').value : +document.getElementById('ft-s').value;

  const P = Math.min(Math.max(rawP, 100), 100000000);
  const r = Math.min(Math.max(rawR, 0.1), 30) / 100;
  const t = Math.min(Math.max(rawT, 0.1), 30);

  if (isNaN(P) || P <= 0 || isNaN(t) || t <= 0 || isNaN(r) || r < 0) {
    document.getElementById('f-mat').textContent = fmt(0);
    document.getElementById('f-p').textContent = fmt(0);
    document.getElementById('f-int').textContent = fmt(0);
    document.getElementById('f-yld').textContent = '0.00% p.a.';
    updateDonut('fp-arc', 'fi-arc', 0, 0);
    const intPctEl = document.getElementById('f-int-pct');
    if (intPctEl) intPctEl.textContent = '—';
    return;
  }

  const A = P * Math.pow(1 + r / fdc, fdc * t);
  const int = A - P;
  const eff = (Math.pow(1 + r / fdc, fdc) - 1) * 100;

  document.getElementById('f-mat').textContent = fmt(A);
  document.getElementById('f-p').textContent = fmt(P);
  document.getElementById('f-int').textContent = fmt(int);
  document.getElementById('f-yld').textContent = eff.toFixed(2) + '% p.a.';
  updateDonut('fp-arc', 'fi-arc', P, int);
  const intPctEl = document.getElementById('f-int-pct');
  if (intPctEl) intPctEl.textContent = A > 0 ? ((int / A) * 100).toFixed(0) + '%' : '—';
  updateAmountInWords('fp-i', 'fp-words');
  savePreferences();
}
const cf = calculateFD;

// ─── RECURRING DEPOSIT (RD) ───
function calculateRD() {
  const rawM = document.getElementById('ra-i') ? +document.getElementById('ra-i').value : +document.getElementById('ra-s').value;
  const rawR = document.getElementById('rr-i') ? +document.getElementById('rr-i').value : +document.getElementById('rr-s').value;
  const rawYr = document.getElementById('rt-i') ? +document.getElementById('rt-i').value : +document.getElementById('rt-s').value;

  const M = Math.min(Math.max(rawM, 100), 10000000);
  const mr = Math.min(Math.max(rawR, 0.1), 30) / 100 / 12;
  const yr = Math.min(Math.max(rawYr, 0.25), 30);

  if (isNaN(M) || M <= 0 || isNaN(yr) || yr <= 0 || isNaN(mr) || mr < 0) {
    document.getElementById('r-mat').textContent = fmt(0);
    document.getElementById('r-inv').textContent = fmt(0);
    document.getElementById('r-int').textContent = fmt(0);
    document.getElementById('r-eff').textContent = '—';
    updateDonut('ri-arc', 'rr-arc', 0, 0);
    const intPctEl = document.getElementById('r-int-pct');
    if (intPctEl) intPctEl.textContent = '—';
    return;
  }

  const totalMonths = Math.max(1, Math.round(yr * 12));
  let bal = 0;
  for (let i = 0; i < totalMonths; i++) {
    bal = (bal + M) * (1 + mr);
  }
  const dep = M * totalMonths;
  const ret = bal - dep;
  // Effective Annual Yield (compounded annual growth rate / APY)
  const eff = (Math.pow(1 + mr, 12) - 1) * 100;

  document.getElementById('r-mat').textContent = fmt(bal);
  document.getElementById('r-inv').textContent = fmt(dep);
  document.getElementById('r-int').textContent = fmt(ret);
  document.getElementById('r-eff').textContent = eff > 0 ? eff.toFixed(2) + '% p.a.' : '—';
  updateDonut('ri-arc', 'rr-arc', dep, ret);
  const intPctEl = document.getElementById('r-int-pct');
  if (intPctEl) intPctEl.textContent = bal > 0 ? ((ret / bal) * 100).toFixed(0) + '%' : '—';
  updateAmountInWords('ra-i', 'ra-words');
  savePreferences();
}
const cr = calculateRD;

// ─── LUMPSUM ───
function calculateLumpsum() {
  const rawP = document.getElementById('la-i') ? +document.getElementById('la-i').value : +document.getElementById('la-s').value;
  const rawR = document.getElementById('lr-i') ? +document.getElementById('lr-i').value : +document.getElementById('lr-s').value;
  const rawT = document.getElementById('lt-i') ? +document.getElementById('lt-i').value : +document.getElementById('lt-s').value;
  const rawInf = document.getElementById('li-i') ? +document.getElementById('li-i').value : +document.getElementById('li-s').value;

  const P = Math.min(Math.max(rawP, 100), 100000000);
  const r = Math.min(Math.max(rawR, 0.1), 40) / 100;
  const t = Math.min(Math.max(rawT, 0.1), 50);
  const inf = Math.min(Math.max(rawInf, 0), 25) / 100;

  if (isNaN(P) || P <= 0 || isNaN(t) || t <= 0 || isNaN(r) || r < 0) {
    document.getElementById('l-fv').textContent = fmt(0);
    document.getElementById('l-p').textContent = fmt(0);
    document.getElementById('l-g').textContent = fmt(0);
    document.getElementById('l-rl').textContent = fmt(0);
    document.getElementById('l-ml').textContent = '0.00x';
    updateDonut('lp-arc', 'lg-arc', 0, 0);
    const gainPctEl = document.getElementById('l-gain-pct');
    if (gainPctEl) gainPctEl.textContent = '—';
    return;
  }

  const fv = P * Math.pow(1 + r, t);
  const g = fv - P;
  const rl = fv / Math.pow(1 + (isNaN(inf) ? 0 : inf), t);

  document.getElementById('l-fv').textContent = fmtC(fv);
  document.getElementById('l-p').textContent = fmt(P);
  document.getElementById('l-g').textContent = fmt(g);
  document.getElementById('l-rl').textContent = fmtC(rl);
  document.getElementById('l-ml').textContent = P > 0 ? (fv / P).toFixed(2) + 'x' : '0.00x';
  updateDonut('lp-arc', 'lg-arc', P, g);
  const gainPctEl = document.getElementById('l-gain-pct');
  if (gainPctEl) gainPctEl.textContent = fv > 0 ? ((g / fv) * 100).toFixed(0) + '%' : '—';
  updateAmountInWords('la-i', 'la-words');
  savePreferences();
}
const cl = calculateLumpsum;

// ─── COMPARE INVESTMENTS ───
function compareInvestments() {
  const rawP = document.getElementById('ca-i') ? +document.getElementById('ca-i').value : +document.getElementById('ca-s').value;
  const rawT = document.getElementById('ct-i') ? +document.getElementById('ct-i').value : +document.getElementById('ct-s').value;

  const P = Math.min(Math.max(rawP, 1000), 100000000);
  const T = Math.min(Math.max(rawT, 1), 40);

  if (isNaN(P) || P <= 0 || isNaN(T) || T <= 0) {
    const grid = document.getElementById('cmp-grid');
    if (grid) grid.innerHTML = '<div style="color:var(--text3);padding:24px;text-align:center;grid-column:1/-1">Please enter a valid investment amount and tenure.</div>';
    const tb = document.getElementById('cmp-tbody');
    if (tb) tb.innerHTML = '';
    return;
  }
  const sm = P / (T * 12), sr = 12 / 100 / 12;
  let sc = 0;
  for (let m = 0; m < T * 12; m++) sc = (sc + sm) * (1 + sr);
  const fdA = P * Math.pow(1 + 7 / 100 / 4, 4 * T);
  const rm = P / (T * 12), rr = 6.5 / 100 / 12;
  let rb = 0;
  for (let i = 0; i < T * 12; i++) rb = (rb + rm) * (1 + rr);

  const opts = [
    { icon: '📈', name: 'SIP Equity MF', rate: '~12%', inv: sm * T * 12, val: sc, note: 'Monthly ' + fmt(sm) },
    { icon: '💎', name: 'Lumpsum Equity', rate: '~12%', inv: P, val: P * Math.pow(1.12, T), note: 'One-time invest' },
    { icon: '🏦', name: 'Fixed Deposit', rate: '7%', inv: P, val: fdA, note: 'Quarterly comp.' },
    { icon: '💰', name: 'Recurring Deposit', rate: '6.5%', inv: rm * T * 12, val: rb, note: 'Monthly ' + fmt(rm) },
    { icon: '📊', name: 'Debt Fund', rate: '~7%', inv: P, val: P * Math.pow(1.07, T), note: 'Debt mutual fund' },
    { icon: '🏛️', name: 'PPF Scheme', rate: '7.1%', inv: P, val: P * Math.pow(1.071, T), note: 'Govt. backed' },
  ];

  const mx = Math.max(...opts.map(o => o.val));
  opts.sort((a, b) => b.val - a.val);

  document.getElementById('cmp-grid').innerHTML = opts.map(o => `
    <div class="cmp-card${o.val === mx ? ' winner' : ''}">
      <div class="cmp-icon">${o.icon}</div>
      <div class="cmp-name">${o.name}</div>
      <div class="cmp-amt">${fmtC(o.val)}</div>
      <div class="cmp-note">${o.note}</div>
      ${o.val === mx ? '<div class="win-tag">🏆 Top Wealth Builder</div>' : ''}
    </div>`).join('');

  document.getElementById('cmp-tbody').innerHTML = opts.map(o => `
    <tr>
      <td>${o.icon} ${o.name}</td>
      <td>${fmt(o.inv)}</td>
      <td class="tg">${fmt(o.val - o.inv)}</td>
      <td class="tb">${fmtC(o.val)}</td>
      <td>${o.rate} p.a.</td>
    </tr>`).join('');
  updateAmountInWords('ca-i', 'ca-words');
  savePreferences();
}
const cmp = compareInvestments;

// ─── LOAN COMPARISON ───
const compareLoans = [
  { icon: '🏠', name: 'Home Loan', rate: 8.5, color: '#0066f5', bg: 'var(--blue-lt)' },
  { icon: '🚗', name: 'Car Loan', rate: 9.0, color: '#00b386', bg: 'var(--green-lt)' },
  { icon: '👤', name: 'Personal Loan', rate: 14.0, color: '#e8645a', bg: 'var(--red-lt)' },
];

function calcEMIval(P, r, n) {
  if (P <= 0 || n <= 0) return 0;
  const mr = r / 100 / 12;
  if (mr === 0) return P / n;
  const pow = Math.pow(1 + mr, n);
  return P * mr * pow / (pow - 1);
}

function compareLoanProducts() {
  const rawP = document.getElementById('cl-p-i') ? +document.getElementById('cl-p-i').value : +document.getElementById('cl-p-s').value;
  const rawT = document.getElementById('cl-t-i') ? +document.getElementById('cl-t-i').value : +document.getElementById('cl-t-s').value;

  const P = Math.min(Math.max(rawP, 1000), 100000000);
  const T = Math.min(Math.max(rawT, 1), 30);
  const n = T * 12;

  // Read customizable loan comparison rates from inputs if present
  const rHome = parseFloat(document.getElementById('cl-r1-i')?.value);
  const rCar = parseFloat(document.getElementById('cl-r2-i')?.value);
  const rPersonal = parseFloat(document.getElementById('cl-r3-i')?.value);
  if (!isNaN(rHome) && rHome > 0) compareLoans[0].rate = Math.min(Math.max(rHome, 0.1), 40);
  if (!isNaN(rCar) && rCar > 0) compareLoans[1].rate = Math.min(Math.max(rCar, 0.1), 40);
  if (!isNaN(rPersonal) && rPersonal > 0) compareLoans[2].rate = Math.min(Math.max(rPersonal, 0.1), 40);

  if (isNaN(P) || isNaN(T) || n <= 0 || P < 100) {
    document.getElementById('loan-cmp-cards').innerHTML = `<div style="color:var(--text3);padding:24px;text-align:center;grid-column:1/-1">Please enter a loan amount of at least ${fmt(100)} and valid tenure.</div>`;
    document.getElementById('loan-cmp-tbody').innerHTML = '';
    const ytbody = document.getElementById('loan-cmp-year-tbody');
    if (ytbody) ytbody.innerHTML = '';
    return;
  }

  const results = compareLoans.map(l => {
    const emi = calcEMIval(P, l.rate, n);
    const total = emi * n;
    const interest = total - P;
    return { ...l, emi, total, interest, intPct: (interest / total * 100) };
  });

  const minEMI = Math.min(...results.map(r => r.emi));

  // Cards
  document.getElementById('loan-cmp-cards').innerHTML = results.map(r => `
    <div class="cmp-card${r.emi === minEMI ? ' winner' : ''}">
      <div class="cmp-icon">${r.icon}</div>
      <div class="cmp-name">${r.name}</div>
      <div class="cmp-amt" style="color:${r.color}">${fmt(r.emi)}<span style="font-size:0.7rem;font-weight:500;color:var(--text2)">/mo</span></div>
      <div class="cmp-note">@ ${r.rate}% p.a.</div>
      <div class="cmp-note" style="margin-top:4px">Interest: ${fmt(r.interest)}</div>
      ${r.emi === minEMI ? '<div class="win-tag" style="background:' + r.color + '">💰 Lowest EMI</div>' : ''}
    </div>`).join('');

  // Table
  document.getElementById('loan-cmp-tbody').innerHTML = results.map(r => `
    <tr>
      <td><span style="display:inline-flex;align-items:center;gap:6px">${r.icon} ${r.name}</span></td>
      <td><span style="color:${r.color};font-weight:700">${r.rate}%</span></td>
      <td class="tb">${fmt(r.emi)}</td>
      <td class="tr">${fmt(r.interest)}</td>
      <td style="font-weight:700">${fmt(r.total)}</td>
      <td>
        <div style="display:flex;align-items:center;gap:6px">
          <div style="flex:1;background:var(--border);border-radius:3px;height:6px;overflow:hidden">
            <div style="width:${r.intPct.toFixed(1)}%;height:100%;background:${r.color};border-radius:3px"></div>
          </div>
          <span style="font-size:0.75rem;white-space:nowrap;color:var(--text2)">${r.intPct.toFixed(1)}%</span>
        </div>
      </td>
    </tr>`).join('');

  // Year-wise interest outflow (build HTML string first for O(1) DOM insert)
  const ytbody = document.getElementById('loan-cmp-year-tbody');
  ytbody.innerHTML = '';
  const bals = compareLoans.map(l => ({ bal: P, mr: l.rate / 100 / 12, emi: calcEMIval(P, l.rate, n) }));
  let yrowsHtml = '';
  for (let y = 1; y <= T; y++) {
    const ints = bals.map(b => {
      let yi = 0;
      for (let m = 0; m < 12; m++) {
        const ip = b.bal * b.mr, pp = Math.min(b.emi - ip, b.bal);
        yi += ip;
        b.bal = Math.max(0, b.bal - pp);
      }
      return yi;
    });
    const minInt = Math.min(...ints);
    const cheapIdx = ints.indexOf(minInt);
    yrowsHtml += `<tr>
      <td>Year ${y}</td>
      <td style="color:#0057d9;font-weight:600">${fmt(ints[0])}</td>
      <td style="color:#00b386;font-weight:600">${fmt(ints[1])}</td>
      <td style="color:#e8645a;font-weight:600">${fmt(ints[2])}</td>
      <td><span class="price-tag tag-profit">${compareLoans[cheapIdx].icon} ${compareLoans[cheapIdx].name.split(' ')[0]}</span></td>
    </tr>`;
  }
  ytbody.innerHTML = yrowsHtml;
  updateAmountInWords('cl-p-i', 'cl-words');
  savePreferences();
}
const cmpLoan = compareLoanProducts;

// ─── LOANS SUB-NAV & BALANCE TRANSFER CALCULATOR ───
let currentLoansSub = 'compare';

function switchLoansSub(type, el) {
  currentLoansSub = type;
  document.querySelectorAll('#tab-compare-loan .subnav-pills .chip').forEach(c => {
    const isAct = c.dataset.val === type;
    c.classList.toggle('active', isAct);
    c.setAttribute('aria-selected', isAct ? 'true' : 'false');
  });

  const compSec = document.getElementById('loans-sub-compare');
  const refSec = document.getElementById('loans-sub-refinance');
  const topSec = document.getElementById('loans-sub-topup');
  if (compSec) compSec.style.display = type === 'compare' ? 'block' : 'none';
  if (refSec) refSec.style.display = type === 'refinance' ? 'block' : 'none';
  if (topSec) topSec.style.display = type === 'topup' ? 'block' : 'none';

  if (type === 'compare') {
    compareLoanProducts();
  } else if (type === 'refinance') {
    calcBalanceTransfer();
    updateAmountInWords('bt-p-i', 'bt-words');
  } else if (type === 'topup') {
    calcTopUp();
    updateAmountInWords('tu-p-i', 'tu-p-words');
    updateAmountInWords('tu-amt-i', 'tu-amt-words');
  }
  (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : setTimeout)(() => {
    const activeSub = document.getElementById('loans-sub-' + type);
    if (activeSub) activeSub.querySelectorAll('input[type=range]').forEach(sl => updateSliderFill(sl));
  });
  savePreferences();
  triggerHaptic('light');
}

function setBtPrincipal(val) {
  const pInput = document.getElementById('bt-p-i');
  const pSlider = document.getElementById('bt-p-s');
  if (pInput && pSlider) {
    pInput.value = val;
    pSlider.value = val;
    updateSliderFill(pSlider);
    updateAmountInWords('bt-p-i', 'bt-words');
    calcBalanceTransfer();
    triggerHaptic('medium');
  }
}

function setBtFeeType(type, el) {
  document.querySelectorAll('.fee-type-btn[data-bt-fee-type]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.btFeeType === type);
  });
  const pfx = document.getElementById('bt-fee-pfx');
  const sfx = document.getElementById('bt-fee-sfx');
  const feeInp = document.getElementById('bt-fee-i');

  if (type === 'pct') {
    if (pfx) pfx.style.display = 'none';
    if (sfx) sfx.style.display = 'flex';
    if (feeInp && feeInp.value > 10) feeInp.value = 0.5;
  } else {
    if (pfx) {
      pfx.style.display = 'flex';
      pfx.textContent = currentCurrency.symbol;
    }
    if (sfx) sfx.style.display = 'none';
    if (feeInp && feeInp.value <= 5) feeInp.value = 15000;
  }
  calcBalanceTransfer();
  triggerHaptic('light');
}

function calcBalanceTransfer() {
  const pInput = document.getElementById('bt-p-i') || document.getElementById('bt-p-s');
  const tInput = document.getElementById('bt-t-i') || document.getElementById('bt-t-s');
  const r1Input = document.getElementById('bt-r1-i') || document.getElementById('bt-r1-s');
  const r2Input = document.getElementById('bt-r2-i') || document.getElementById('bt-r2-s');
  const feeInput = document.getElementById('bt-fee-i');

  if (!pInput || !tInput || !r1Input || !r2Input) return;

  const P = Math.min(Math.max(parseFloat(pInput.value) || 0, 1000), 100000000);
  const T = Math.min(Math.max(parseFloat(tInput.value) || 0, 1), 30);
  const r1 = Math.min(Math.max(parseFloat(r1Input.value) || 0, 0.1), 30);
  const r2 = Math.min(Math.max(parseFloat(r2Input.value) || 0, 0.1), 30);
  const feeVal = Math.max(0, parseFloat(feeInput ? feeInput.value : 0.5) || 0);
  const activeFeeBtn = document.querySelector('.fee-type-btn.active');
  const feeType = activeFeeBtn ? activeFeeBtn.dataset.btFeeType : 'pct';

  const n = T * 12;
  const currentEMI = calcEMIval(P, r1, n);
  const newEMI = calcEMIval(P, r2, n);
  const currentTotal = currentEMI * n;
  const newTotal = newEMI * n;
  const currentInterest = Math.max(0, currentTotal - P);
  const newInterest = Math.max(0, newTotal - P);
  const grossInterestSaved = currentInterest - newInterest;
  const monthlySavings = currentEMI - newEMI;

  const processingFee = feeType === 'pct' ? (P * (feeVal / 100)) : feeVal;
  const netSavings = grossInterestSaved - processingFee;
  const breakevenMonths = (monthlySavings > 0 && processingFee > 0) ? Math.ceil(processingFee / monthlySavings) : 0;

  animateNumber('bt-net-savings', netSavings);
  const netSavEl = document.getElementById('bt-net-savings');
  if (netSavEl) netSavEl.style.color = netSavings >= 0 ? 'var(--green)' : 'var(--red)';
  animateNumber('bt-monthly-savings', monthlySavings, (v) => fmt(v) + '/mo');
  animateNumber('bt-emi-current', currentEMI);
  animateNumber('bt-emi-new', newEMI);
  animateNumber('bt-interest-saved', grossInterestSaved);
  animateNumber('bt-fee-amt', processingFee);
  animateNumber('bt-current-int', currentInterest);

  const breakevenEl = document.getElementById('bt-breakeven');
  if (breakevenEl) {
    if (netSavings > 0 && breakevenMonths > 0) {
      const yrs = Math.floor(breakevenMonths / 12);
      const mos = breakevenMonths % 12;
      let timeStr = yrs > 0 ? `${yrs}y ${mos}m` : `${mos} mos`;
      breakevenEl.textContent = `${breakevenMonths} Mos (${timeStr})`;
    } else if (netSavings > 0) {
      breakevenEl.textContent = 'Immediate';
    } else {
      breakevenEl.textContent = 'Never';
    }
  }

  updateBtInsight(netSavings, breakevenMonths, r1, r2);

  const verdictEl = document.getElementById('bt-verdict');
  if (verdictEl) {
    if (netSavings > 25000) {
      verdictEl.className = 'bt-verdict-badge good';
      verdictEl.innerHTML = `<span>✅ Highly Recommended: Switching to ${r2.toFixed(1)}% saves you <b>${fmtC(netSavings)}</b> net after all transfer fees!</span>`;
    } else if (netSavings > 0) {
      verdictEl.className = 'bt-verdict-badge moderate';
      verdictEl.innerHTML = `<span>⚖️ Moderate Savings: You save <b>${fmt(netSavings)}</b> net. Consider negotiating with your existing lender first.</span>`;
    } else {
      verdictEl.className = 'bt-verdict-badge bad';
      verdictEl.innerHTML = `<span>⚠️ Not Recommended: Transfer fees (${fmt(processingFee)}) outweigh interest savings (${fmt(Math.max(0, grossInterestSaved))}).</span>`;
    }
  }

  // Render Table
  renderBalanceTransferTable(P, T, r1, r2, currentEMI, newEMI);
  updateAmountInWords('bt-p-i', 'bt-words');
  syncActivePresetChips();
  savePreferences();
}

function renderBalanceTransferTable(P, T, r1, r2, emi1, emi2) {
  const tbody = document.getElementById('bt-schedule-tbody');
  if (!tbody) return;

  let bal1 = P, bal2 = P;
  const mr1 = r1 / 100 / 12;
  const mr2 = r2 / 100 / 12;
  let cumSavings = 0;
  let rowsHtml = '';

  for (let y = 1; y <= T; y++) {
    let pmt1 = 0, pmt2 = 0;
    for (let m = 0; m < 12; m++) {
      if (bal1 > 0.01) {
        const ip1 = bal1 * mr1;
        const pp1 = Math.min(emi1 - ip1, bal1);
        pmt1 += (pp1 + ip1);
        bal1 -= pp1;
      }
      if (bal2 > 0.01) {
        const ip2 = bal2 * mr2;
        const pp2 = Math.min(emi2 - ip2, bal2);
        pmt2 += (pp2 + ip2);
        bal2 -= pp2;
      }
    }
    const annualSaved = pmt1 - pmt2;
    cumSavings += annualSaved;
    const savClass = annualSaved >= 0 ? 'tg' : 'tr';
    const savPrefix = annualSaved >= 0 ? '+' : '';
    rowsHtml += `<tr>
      <td>Year ${y}</td>
      <td class="tr">${fmt(pmt1)}</td>
      <td class="tg">${fmt(pmt2)}</td>
      <td class="${savClass}">${savPrefix}${fmt(annualSaved)}</td>
      <td class="tb">${fmt(cumSavings)}</td>
    </tr>`;
  }
  tbody.innerHTML = rowsHtml;
}

// ─── LOAN TOP-UP & RESTRUCTURE SIMULATOR ───
let tuElapsedUnit = 'yr';
let activeTuScenario = 'a';

function selectTuScenario(scen) {
  if (!['a', 'b', 'c'].includes(scen)) return;
  activeTuScenario = scen;
  ['a', 'b', 'c'].forEach(k => {
    const card = document.getElementById('tu-scen-' + k);
    if (card) card.classList.toggle('active', k === scen);
  });
  triggerHaptic('light');
}

function setTuElapsedUnit(unit) {
  tuElapsedUnit = unit;
  const btnYr = document.getElementById('tu-elapsed-unit-yr');
  const btnMo = document.getElementById('tu-elapsed-unit-mo');
  if (btnYr) btnYr.classList.toggle('active', unit === 'yr');
  if (btnMo) btnMo.classList.toggle('active', unit === 'mo');

  const elapInp = document.getElementById('tu-elapsed-i');
  const elapSl = document.getElementById('tu-elapsed-s');
  const origTenure = Math.max(1, parseFloat(document.getElementById('tu-t-i')?.value) || 20);

  if (unit === 'yr') {
    if (elapInp && elapSl) {
      let val = Math.max(1, Math.round((parseFloat(elapInp.value) || 36) / 12));
      val = Math.min(val, Math.max(1, origTenure - 1));
      elapInp.value = val;
      elapInp.min = 1;
      elapInp.max = Math.max(1, origTenure - 1);
      elapInp.dataset.min = 1;
      elapInp.dataset.max = Math.max(1, origTenure - 1);
      elapSl.min = 1;
      elapSl.max = Math.max(1, origTenure - 1);
      elapSl.value = val;
      updateSliderFill(elapSl);
    }
    const minLbl = document.getElementById('tu-elapsed-min-lbl');
    const maxLbl = document.getElementById('tu-elapsed-max-lbl');
    if (minLbl) minLbl.textContent = '1 Yr';
    if (maxLbl) maxLbl.textContent = `${Math.max(1, origTenure - 1)} Yrs`;
  } else {
    if (elapInp && elapSl) {
      let val = Math.max(1, Math.round((parseFloat(elapInp.value) || 3) * 12));
      const maxMos = Math.max(1, (origTenure * 12) - 1);
      val = Math.min(val, maxMos);
      elapInp.value = val;
      elapInp.min = 1;
      elapInp.max = maxMos;
      elapInp.dataset.min = 1;
      elapInp.dataset.max = maxMos;
      elapSl.min = 1;
      elapSl.max = maxMos;
      elapSl.value = val;
      updateSliderFill(elapSl);
    }
    const minLbl = document.getElementById('tu-elapsed-min-lbl');
    const maxLbl = document.getElementById('tu-elapsed-max-lbl');
    if (minLbl) minLbl.textContent = '1 Mo';
    if (maxLbl) maxLbl.textContent = `${Math.max(1, (origTenure * 12) - 1)} Mos`;
  }
  calcTopUp();
  triggerHaptic('light');
}

function setTuOrigPrincipal(val) {
  const pInput = document.getElementById('tu-p-i');
  const pSlider = document.getElementById('tu-p-s');
  if (pInput && pSlider) {
    pInput.value = val;
    pSlider.value = val;
    updateSliderFill(pSlider);
    updateAmountInWords('tu-p-i', 'tu-p-words');
    calcTopUp();
    triggerHaptic('medium');
  }
}

function setTuAmt(val) {
  const aInput = document.getElementById('tu-amt-i');
  const aSlider = document.getElementById('tu-amt-s');
  if (aInput && aSlider) {
    aInput.value = val;
    aSlider.value = val;
    updateSliderFill(aSlider);
    updateAmountInWords('tu-amt-i', 'tu-amt-words');
    calcTopUp();
    triggerHaptic('medium');
  }
}

function calcTopUp() {
  const pInp = document.getElementById('tu-p-i') || document.getElementById('tu-p-s');
  const rInp = document.getElementById('tu-r-i') || document.getElementById('tu-r-s');
  const tInp = document.getElementById('tu-t-i') || document.getElementById('tu-t-s');
  const elapInp = document.getElementById('tu-elapsed-i') || document.getElementById('tu-elapsed-s');
  const amtInp = document.getElementById('tu-amt-i') || document.getElementById('tu-amt-s');
  const topRateInp = document.getElementById('tu-rate-i') || document.getElementById('tu-rate-s');
  const newTenureInp = document.getElementById('tu-newtenure-i') || document.getElementById('tu-newtenure-s');

  if (!pInp || !rInp || !tInp || !elapInp || !amtInp || !topRateInp) return;

  const P0 = Math.min(Math.max(parseFloat(pInp.value) || 0, 1000), 100000000);
  const r0 = Math.min(Math.max(parseFloat(rInp.value) || 0, 0.1), 30);
  const T0 = Math.min(Math.max(parseFloat(tInp.value) || 0, 1), 35);
  const rawElapsed = parseFloat(elapInp.value) || 1;
  const elapsedMonths = tuElapsedUnit === 'yr' ? Math.round(rawElapsed * 12) : Math.round(rawElapsed);
  const maxAllowedMonths = Math.max(1, (T0 * 12) - 1);
  const actualElapsedMonths = Math.min(Math.max(1, elapsedMonths), maxAllowedMonths);

  const topAmt = Math.min(Math.max(parseFloat(amtInp.value) || 0, 1000), 50000000);
  const topRate = Math.min(Math.max(parseFloat(topRateInp.value) || 0, 0.1), 30);
  const newTenureYrs = Math.min(Math.max(parseFloat(newTenureInp ? newTenureInp.value : (T0 - (actualElapsedMonths/12))) || 1, 1), 35);
  const newTenureMonths = Math.round(newTenureYrs * 12);

  // Keep elapsed bounds aligned with original tenure
  const elapSl = document.getElementById('tu-elapsed-s');
  const maxElapBound = tuElapsedUnit === 'yr' ? Math.max(1, Math.round(T0) - 1) : Math.max(1, (Math.round(T0) * 12) - 1);
  if (elapInp && elapSl) {
    elapInp.max = maxElapBound;
    elapInp.dataset.max = maxElapBound;
    elapSl.max = maxElapBound;
    const maxLbl = document.getElementById('tu-elapsed-max-lbl');
    if (maxLbl) maxLbl.textContent = tuElapsedUnit === 'yr' ? `${maxElapBound} Yrs` : `${maxElapBound} Mos`;
    updateSliderFill(elapSl);
  }

  // Update elapsed suffix text
  const elapSfx = document.getElementById('tu-elapsed-sfx');
  if (elapSfx) {
    if (tuElapsedUnit === 'yr') {
      const dispYr = Math.round((actualElapsedMonths / 12) * 10) / 10;
      elapSfx.textContent = `${dispYr} Yr${dispYr > 1 ? 's' : ''} (${actualElapsedMonths} mos)`;
    } else {
      const y = Math.floor(actualElapsedMonths / 12);
      const m = actualElapsedMonths % 12;
      elapSfx.textContent = `${actualElapsedMonths} Mos` + (y > 0 ? ` (${y}y ${m}m)` : '');
    }
  }

  // 1. Original Loan Baseline
  const n0 = T0 * 12;
  const mr0 = r0 / 1200;
  const origEMI = calcEMIval(P0, r0, n0);
  const origTotalCost = origEMI * n0;
  const origTotalInt = Math.max(0, origTotalCost - P0);

  // 2. Amortize Phase 1 (Elapsed Months before Top-Up)
  let bal = P0;
  let cumInterestPaid = 0;
  let cumPrincipalPaid = 0;
  const phase1Yearly = [];
  let curYrInt = 0, curYrPrin = 0, curYrPmt = 0;

  for (let m = 1; m <= actualElapsedMonths; m++) {
    const ip = bal * mr0;
    const pp = Math.min(origEMI - ip, bal);
    bal -= pp;
    cumInterestPaid += ip;
    cumPrincipalPaid += pp;
    curYrInt += ip;
    curYrPrin += pp;
    curYrPmt += (ip + pp);

    if (m % 12 === 0 || m === actualElapsedMonths) {
      const yrNum = Math.ceil(m / 12);
      phase1Yearly.push({
        year: yrNum,
        phase: 'Phase 1: Original Loan',
        openBal: bal + curYrPrin,
        payment: curYrPmt,
        principal: curYrPrin,
        interest: curYrInt,
        closeBal: bal
      });
      curYrInt = 0; curYrPrin = 0; curYrPmt = 0;
    }
  }

  const outstandingBal = Math.max(0, bal);
  const mergedDebt = outstandingBal + topAmt;

  // 3. Scenario A: Consolidated Loan
  const mrTop = topRate / 1200;
  const emiScenarioA = calcEMIval(mergedDebt, topRate, newTenureMonths);
  const futureTotalCostA = emiScenarioA * newTenureMonths;
  const futureInterestA = Math.max(0, futureTotalCostA - mergedDebt);
  const wholeLifetimeInterestA = cumInterestPaid + futureInterestA;
  const costOfTopUpA = Math.max(0, wholeLifetimeInterestA - origTotalInt);
  const emiDiffA = emiScenarioA - origEMI;

  // 4. Scenario B: Separate Tranches (Original continues + Separate Top-Up)
  const remainingOrigMonths = Math.max(1, n0 - actualElapsedMonths);
  const origFutureCost = origEMI * remainingOrigMonths;
  const origFutureInt = Math.max(0, origFutureCost - outstandingBal);
  const emiTopUpSeparate = calcEMIval(topAmt, topRate, remainingOrigMonths);
  const topUpCostSeparate = emiTopUpSeparate * remainingOrigMonths;
  const topUpIntSeparate = Math.max(0, topUpCostSeparate - topAmt);
  const combinedEmiB = origEMI + emiTopUpSeparate;
  const wholeLifetimeInterestB = cumInterestPaid + origFutureInt + topUpIntSeparate;
  const costOfTopUpB = Math.max(0, wholeLifetimeInterestB - origTotalInt);

  // 5. Scenario C: Keep Same EMI (Tenure Extension)
  let extMonths = 0;
  let wholeLifetimeInterestC = 0;
  let canKeepSameEMI = origEMI > (mergedDebt * mrTop);
  if (canKeepSameEMI) {
    extMonths = Math.ceil(-Math.log(1 - (mergedDebt * mrTop / origEMI)) / Math.log(1 + mrTop));
    const futureCostC = origEMI * extMonths;
    const futureIntC = Math.max(0, futureCostC - mergedDebt);
    wholeLifetimeInterestC = cumInterestPaid + futureIntC;
  }

  // Animate Headline & Stat Badges
  animateNumber('tu-hero-lifetime-int', wholeLifetimeInterestA);
  const heroSub = document.getElementById('tu-hero-sub');
  if (heroSub) {
    heroSub.textContent = `Past Interest (${fmtC(cumInterestPaid)}) + Future Interest (${fmtC(futureInterestA)})`;
  }
  animateNumber('tu-new-emi', emiScenarioA, (v) => fmt(v) + '/mo');
  animateNumber('tu-orig-emi', origEMI);
  animateNumber('tu-paid-int', cumInterestPaid);
  animateNumber('tu-bal-before', outstandingBal);
  animateNumber('tu-total-debt', mergedDebt);
  animateNumber('tu-extra-int', costOfTopUpA);

  const emiDiffEl = document.getElementById('tu-emi-diff');
  if (emiDiffEl) {
    if (emiDiffA >= 0) {
      emiDiffEl.className = 'bt-stat-val tr';
      emiDiffEl.textContent = `+${fmt(emiDiffA)}/mo`;
    } else {
      emiDiffEl.className = 'bt-stat-val tg';
      emiDiffEl.textContent = `-${fmt(Math.abs(emiDiffA))}/mo`;
    }
  }

  // Update Scenario Cards
  const scenAEmi = document.getElementById('tu-scen-a-emi');
  const scenADetail = document.getElementById('tu-scen-a-detail');
  if (scenAEmi) scenAEmi.innerHTML = `${fmt(emiScenarioA)}<span style="font-size:.7rem">/mo</span>`;
  if (scenADetail) scenADetail.textContent = `Single merged loan for ${newTenureYrs} yrs. Whole lifetime interest: ${fmtC(wholeLifetimeInterestA)}.`;

  const scenBEmi = document.getElementById('tu-scen-b-emi');
  const scenBDetail = document.getElementById('tu-scen-b-detail');
  if (scenBEmi) scenBEmi.innerHTML = `${fmt(combinedEmiB)}<span style="font-size:.7rem">/mo</span>`;
  if (scenBDetail) scenBDetail.textContent = `Original EMI (${fmt(origEMI)}) + Top-Up (${fmt(emiTopUpSeparate)}). Whole interest: ${fmtC(wholeLifetimeInterestB)}.`;

  const scenCEmi = document.getElementById('tu-scen-c-emi');
  const scenCDetail = document.getElementById('tu-scen-c-detail');
  if (scenCEmi) scenCEmi.innerHTML = `${fmt(origEMI)}<span style="font-size:.7rem">/mo</span>`;
  if (scenCDetail) {
    if (canKeepSameEMI) {
      const extYrs = Math.floor(extMonths / 12);
      const extMos = extMonths % 12;
      const extraTenureMos = Math.max(0, extMonths - remainingOrigMonths);
      const extraY = Math.floor(extraTenureMos / 12);
      const extraM = extraTenureMos % 12;
      scenCDetail.textContent = `Tenure extends to ${extYrs}y ${extMos}m (+${extraY}y ${extraM}m). Whole interest jumps to ${fmtC(wholeLifetimeInterestC)}.`;
    } else {
      scenCDetail.textContent = `EMI too low to cover monthly interest on ${fmtC(mergedDebt)}. EMI increase is required.`;
    }
  }

  updateTuInsight(
    { totalInterest: wholeLifetimeInterestA, mergedEMI: emiScenarioA },
    { totalInterest: wholeLifetimeInterestB, combinedEMI: combinedEmiB },
    canKeepSameEMI ? { totalInterest: wholeLifetimeInterestC, targetEMI: origEMI } : { totalInterest: Infinity, targetEMI: origEMI }
  );

  // Render Schedule Table
  renderTopUpTable(phase1Yearly, mergedDebt, newTenureMonths, topRate, emiScenarioA, topAmt, actualElapsedMonths);
  updateAmountInWords('tu-p-i', 'tu-p-words');
  updateAmountInWords('tu-amt-i', 'tu-amt-words');
  syncActivePresetChips();
  savePreferences();
}

function renderTopUpTable(phase1Data, mergedPrincipal, remainingMonths, topRate, newEMI, topAmt, elapsedMonths) {
  const tbody = document.getElementById('tu-schedule-tbody');
  if (!tbody) return;

  let rowsHtml = '';
  // Render Phase 1 rows
  phase1Data.forEach(row => {
    rowsHtml += `<tr>
      <td>Year ${row.year}</td>
      <td><span class="status-pill-orig">Original Loan</span></td>
      <td class="tr">${fmt(row.openBal)}</td>
      <td class="tb">${fmt(row.payment)}</td>
      <td class="tg">${fmt(row.principal)}</td>
      <td class="tr">${fmt(row.interest)}</td>
      <td class="tb">${fmt(row.closeBal)}</td>
    </tr>`;
  });

  // Render Phase 2 rows
  let bal = mergedPrincipal;
  const mr = topRate / 1200;
  const elapsedYrs = Math.ceil(elapsedMonths / 12);
  const remainingYrs = Math.ceil(remainingMonths / 12);

  for (let y = 1; y <= remainingYrs; y++) {
    const yrNum = elapsedYrs + y;
    let yPrin = 0, yInt = 0, yPmt = 0;
    const isTopUpYear = (y === 1);
    const startBal = bal;

    for (let m = 0; m < 12; m++) {
      if (bal <= 0.01) break;
      const ip = bal * mr;
      const pp = Math.min(newEMI - ip, bal);
      if (pp <= 0) break;
      bal -= pp;
      yInt += ip;
      yPrin += pp;
      yPmt += (ip + pp);
    }

    const phaseTag = isTopUpYear 
      ? `<span class="status-pill-topup">Top-Up (+${fmtC(topAmt)})</span>` 
      : `<span class="status-pill-topup">Restructured</span>`;

    rowsHtml += `<tr>
      <td>Year ${yrNum}</td>
      <td>${phaseTag}</td>
      <td class="tr">${fmt(startBal)}</td>
      <td class="tb">${fmt(yPmt)}</td>
      <td class="tg">${fmt(yPrin)}</td>
      <td class="tr">${fmt(yInt)}</td>
      <td class="tb">${fmt(Math.max(0, bal))}</td>
    </tr>`;
  }
  tbody.innerHTML = rowsHtml;
}

// ─── STOCK AVERAGE CALCULATOR ───
let avgType = 'stock';
let avgRowCount = 0;

const avgLabels = {
  stock: { qty: 'SHARES', price: 'Buy Price', unit: 'shares' },
  mf: { qty: 'UNITS', price: 'Buy Price / NAV', unit: 'units' },
  crypto: { qty: 'COINS', price: 'Buy Price', unit: 'coins' }
};

function setAvgType(t, el) {
  document.querySelectorAll('#tab-avg .chip').forEach(b => b.classList.remove('active'));
  if (el) el.classList.add('active');
  avgType = t;
  const colLbl = document.getElementById('avg-lbl-col1');
  if (colLbl && avgLabels[t]) colLbl.textContent = avgLabels[t].qty;
  calcAvg();
  savePreferences();
}

function addAvgRow(qty = '', price = '') {
  avgRowCount++;
  const n = avgRowCount;
  const container = document.getElementById('avg-rows');
  const displayNum = (container ? container.querySelectorAll('.buy-row').length : 0) + 1;
  const div = document.createElement('div');
  div.className = 'buy-row';
  div.id = 'avg-row-' + n;
  div.innerHTML = `
    <div class="buy-num">${displayNum}</div>
    <div class="inp-wrap avg-inp-wrap">
      <input class="inp avg-inp" type="number" id="avg-qty-${n}" value="${qty}" min="0" step="any" placeholder="0" data-calc="avg" aria-label="Quantity for tranche ${displayNum}">
    </div>
    <div class="inp-wrap avg-inp-wrap">
      <input class="inp avg-inp" type="number" id="avg-price-${n}" value="${price}" min="0" placeholder="0.00" step="any" data-calc="avg" aria-label="Buy price for tranche ${displayNum}">
    </div>
    <button type="button" class="del-btn" data-action="remove-avg-row" data-val="${n}" title="Remove tranche ${displayNum}" aria-label="Remove buy tranche ${displayNum}">×</button>`;
  container.appendChild(div);
  calcAvg();
  savePreferences();
}

function removeAvgRow(n) {
  const el = document.getElementById('avg-row-' + n);
  if (el) el.remove();
  const rows = document.querySelectorAll('#avg-rows .buy-row');
  rows.forEach((r, i) => {
    const idx = i + 1;
    const rowId = r.id.replace('avg-row-', '');
    const num = r.querySelector('.buy-num');
    if (num) num.textContent = idx;
    const qtyInp = document.getElementById('avg-qty-' + rowId);
    if (qtyInp) qtyInp.setAttribute('aria-label', `Quantity for tranche ${idx}`);
    const priceInp = document.getElementById('avg-price-' + rowId);
    if (priceInp) priceInp.setAttribute('aria-label', `Buy price for tranche ${idx}`);
    const delBtn = r.querySelector('.del-btn');
    if (delBtn) {
      delBtn.setAttribute('title', `Remove tranche ${idx}`);
      delBtn.setAttribute('aria-label', `Remove buy tranche ${idx}`);
    }
  });
  calcAvg();
  savePreferences();
}

function getAvgRows() {
  return [...document.querySelectorAll('#avg-rows .buy-row')].map(row => {
    const id = row.id.replace('avg-row-', '');
    const q = parseFloat(document.getElementById('avg-qty-' + id)?.value) || 0;
    const p = parseFloat(document.getElementById('avg-price-' + id)?.value) || 0;
    return { id, qty: q, price: p, inv: q * p };
  }).filter(r => r.qty > 0 && r.price > 0);
}

function getAllAvgRowInputs() {
  return [...document.querySelectorAll('#avg-rows .buy-row')].map(row => {
    const id = row.id.replace('avg-row-', '');
    const q = document.getElementById('avg-qty-' + id)?.value ?? '';
    const p = document.getElementById('avg-price-' + id)?.value ?? '';
    return { qty: q, price: p };
  });
}

function calcAvg() {
  const rows = getAvgRows();
  const cmp = parseFloat(document.getElementById('avg-cmp')?.value) || 0;
  const resDiv = document.getElementById('avg-results');
  const tbody = document.getElementById('avg-tbody');
  const tfoot = document.getElementById('avg-tfoot');
  const totalTag = document.getElementById('avg-total-tag');
  const lbl = avgLabels[avgType] || avgLabels.stock;
  const sym = currentCurrency.symbol === 'AED' ? 'AED ' : currentCurrency.symbol;
  const loc = currentCurrency.locale;

  if (rows.length === 0) {
    resDiv.innerHTML = `
      <div style="text-align:center;padding:36px 16px;color:var(--text3)">
        <div style="font-size:2.5rem;margin-bottom:8px">⚖️</div>
        <div style="font-size:0.9rem;font-weight:600">Add buy entries to compute average price</div>
      </div>`;
    tbody.innerHTML = '';
    tfoot.innerHTML = '';
    totalTag.textContent = '';
    savePreferences();
    return;
  }

  const totalQty = rows.reduce((s, r) => s + r.qty, 0);
  const totalInv = rows.reduce((s, r) => s + r.inv, 0);
  const avgPrice = totalInv / totalQty;

  const curVal = cmp > 0 ? totalQty * cmp : 0;
  const pnl = curVal - totalInv;
  const pnlPct = totalInv > 0 ? (pnl / totalInv) * 100 : 0;
  const isProfit = pnl >= 0;

  resDiv.innerHTML = `
    <div class="avg-hero-stat">
      <div class="avg-hero-lbl">AVERAGE BUY PRICE</div>
      <div class="avg-hero-val">${sym}${avgPrice.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
    </div>
    <div class="avg-stats-grid">
      <div class="avg-stat-card">
        <div class="avg-stat-lbl">TOTAL ${lbl.qty}</div>
        <div class="avg-stat-val">${totalQty.toLocaleString(loc, { maximumFractionDigits: 4 })}</div>
      </div>
      <div class="avg-stat-card">
        <div class="avg-stat-lbl">TOTAL INVESTED</div>
        <div class="avg-stat-val">${fmt(totalInv)}</div>
      </div>
      <div class="avg-stat-card">
        <div class="avg-stat-lbl">NO. OF BUYS</div>
        <div class="avg-stat-val">${rows.length}</div>
      </div>
      <div class="avg-stat-card">
        <div class="avg-stat-lbl">BREAK-EVEN PRICE</div>
        <div class="avg-stat-val">${sym}${avgPrice.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
      </div>
    </div>
    ${cmp > 0 ? `
    <div class="avg-pnl-card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <span style="font-size:.83rem;color:var(--text2);font-weight:700">Current Portfolio Value</span>
        <span style="font-size:1.1rem;font-weight:800">${fmt(curVal)}</span>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
        <span style="font-size:.83rem;color:var(--text2);font-weight:700">Unrealized P&amp;L</span>
        <span style="font-size:1.1rem;font-weight:800;color:${isProfit ? 'var(--green)' : 'var(--red)'}">${isProfit ? '+' : ''}${fmt(pnl)} (${isProfit ? '+' : ''}${pnlPct.toFixed(2)}%)</span>
      </div>
      <div class="avg-bar-wrap">
        <div class="avg-bar" style="width:${Math.min(Math.abs(pnlPct), 100)}%;background:${isProfit ? 'var(--green)' : 'var(--red)'}"></div>
      </div>
      <div style="display:flex;justify-content:space-between;margin-top:8px;font-size:0.75rem;color:var(--text3);font-weight:600">
        <span>Avg Cost: ${sym}${avgPrice.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
        <span>CMP: ${sym}${cmp.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
      </div>
    </div>` : `<div class="avg-cmp-banner">Enter CMP above to calculate live P&L</div>`}`;

  // Table
  tbody.innerHTML = rows.map((r, i) => {
    const rowPnl = cmp > 0 ? (cmp - r.price) * r.qty : null;
    const rowPct = cmp > 0 ? ((cmp - r.price) / r.price) * 100 : null;
    const invPct = totalInv > 0 ? (r.inv / totalInv) * 100 : 0;
    return `<tr>
      <td><span class="buy-num-sm">${i + 1}</span></td>
      <td style="font-weight:700">${r.qty.toLocaleString(loc, { maximumFractionDigits: 4 })}</td>
      <td>${sym}${r.price.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      <td style="font-weight:700">${fmt(r.inv)}</td>
      <td>
        <div class="weight-bar-wrap">
          <div class="weight-bar-track">
            <div class="weight-bar-fill" style="width:${invPct.toFixed(1)}%"></div>
          </div>
          <span class="weight-bar-pct">${invPct.toFixed(1)}%</span>
        </div>
      </td>
      <td>${rowPnl !== null
        ? `<span class="price-tag ${rowPnl >= 0 ? 'tag-profit' : 'tag-loss'}">${rowPnl >= 0 ? '+' : ''}${fmt(rowPnl)} (${rowPct >= 0 ? '+' : ''}${rowPct.toFixed(1)}%)</span>`
        : '<span style="color:var(--text3);font-size:.85rem;font-weight:600">—</span>'
      }</td>
    </tr>`;
  }).join('');

  const totalPnl = cmp > 0 ? (cmp * totalQty) - totalInv : null;
  tfoot.innerHTML = `<tr>
    <td style="font-weight:800">Total</td>
    <td style="font-weight:800">${totalQty.toLocaleString(loc, { maximumFractionDigits: 4 })}</td>
    <td class="tg" style="font-weight:800;color:var(--green)">Avg ${sym}${avgPrice.toLocaleString(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
    <td style="font-weight:800">${fmt(totalInv)}</td>
    <td style="font-weight:800">100%</td>
    <td>${totalPnl !== null
      ? `<span class="price-tag ${totalPnl >= 0 ? 'tag-profit' : 'tag-loss'}">${totalPnl >= 0 ? '+' : ''}${fmt(totalPnl)}</span>`
      : '<span style="color:var(--text3);font-size:.85rem;font-weight:600">—</span>'}</td>
  </tr>`;

  totalTag.textContent = `${rows.length} ${rows.length === 1 ? 'buy' : 'buys'} • ${totalQty.toLocaleString(loc, { maximumFractionDigits: 4 })} ${lbl.unit}`;
  savePreferences();
}

// ─── EXPORT & PRINT SYSTEM ───

function getActiveTabKey() {
  return document.querySelector('.tabbar-item.active')?.dataset.tab || 'emi';
}

function openExportModal(tabKey) {
  if (tabKey) switchTab(tabKey);
  const activeTab = tabKey || getActiveTabKey();
  const modal = document.getElementById('exportModal');
  const subTitle = document.getElementById('export-modal-subtitle');
  const summaryBox = document.getElementById('export-summary-box');
  const emiScope = document.getElementById('export-emi-options');

  if (emiScope) {
    emiScope.style.display = (activeTab === 'emi') ? 'block' : 'none';
    const isYr = emiMode === 'yr';
    document.getElementById('export-pill-yr')?.classList.toggle('active', isYr);
    document.getElementById('export-pill-mo')?.classList.toggle('active', !isYr);
  }

  if (activeTab === 'emi') {
    if (subTitle) subTitle.textContent = 'Loan EMI Repayment Schedule & Prepayment Breakdown';
    const p = document.getElementById('ep-i')?.value || '5000000';
    const emi = document.getElementById('e-emi')?.textContent || fmt(0);
    const int = document.getElementById('e-int')?.textContent || fmt(0);
    const tot = document.getElementById('e-tot')?.textContent || fmt(0);
    if (summaryBox) {
      summaryBox.innerHTML = `
        <div class="export-summary-item"><span class="export-summary-lbl">Loan Amount</span><span class="export-summary-val">${fmt(+p)}</span></div>
        <div class="export-summary-item"><span class="export-summary-lbl">Monthly EMI</span><span class="export-summary-val" style="color:var(--green)">${emi}</span></div>
        <div class="export-summary-item"><span class="export-summary-lbl">Total Interest</span><span class="export-summary-val" style="color:var(--red)">${int}</span></div>
        <div class="export-summary-item"><span class="export-summary-lbl">Total Outflow</span><span class="export-summary-val">${tot}</span></div>
      `;
    }
  } else if (activeTab === 'sip') {
    if (subTitle) subTitle.textContent = 'SIP Wealth Accumulation & Compound Returns';
    const sa = document.getElementById('sa-i')?.value || '10000';
    const inv = document.getElementById('s-inv')?.textContent || fmt(0);
    const gain = document.getElementById('s-ret')?.textContent || fmt(0);
    const tot = document.getElementById('s-tot')?.textContent || fmt(0);
    if (summaryBox) {
      summaryBox.innerHTML = `
        <div class="export-summary-item"><span class="export-summary-lbl">Monthly SIP</span><span class="export-summary-val">${fmt(+sa)}</span></div>
        <div class="export-summary-item"><span class="export-summary-lbl">Total Invested</span><span class="export-summary-val">${inv}</span></div>
        <div class="export-summary-item"><span class="export-summary-lbl">Accrued Gains</span><span class="export-summary-val" style="color:var(--green)">${gain}</span></div>
        <div class="export-summary-item"><span class="export-summary-lbl">Maturity Corpus</span><span class="export-summary-val" style="color:var(--green)">${tot}</span></div>
      `;
    }
  } else if (activeTab === 'compare-loan') {
    if (currentLoansSub === 'refinance') {
      if (subTitle) subTitle.textContent = 'Balance Transfer & Refinance Savings Analysis';
      const net = document.getElementById('bt-net-savings')?.textContent || fmt(0);
      const mo = document.getElementById('bt-monthly-savings')?.textContent || fmt(0);
      const be = document.getElementById('bt-breakeven')?.textContent || '—';
      if (summaryBox) {
        summaryBox.innerHTML = `
          <div class="export-summary-item"><span class="export-summary-lbl">Net Savings</span><span class="export-summary-val" style="color:var(--green)">${net}</span></div>
          <div class="export-summary-item"><span class="export-summary-lbl">Monthly Saved</span><span class="export-summary-val">${mo}</span></div>
          <div class="export-summary-item"><span class="export-summary-lbl">Break-Even</span><span class="export-summary-val">${be}</span></div>
        `;
      }
    } else if (currentLoansSub === 'topup') {
      if (subTitle) subTitle.textContent = 'Loan Top-Up & Restructure Lifecycle Statement';
      const newEmi = document.getElementById('tu-new-emi')?.textContent || fmt(0);
      const debt = document.getElementById('tu-total-debt')?.textContent || fmt(0);
      const lifeInt = document.getElementById('tu-hero-lifetime-int')?.textContent || fmt(0);
      if (summaryBox) {
        summaryBox.innerHTML = `
          <div class="export-summary-item"><span class="export-summary-lbl">Merged Debt</span><span class="export-summary-val">${debt}</span></div>
          <div class="export-summary-item"><span class="export-summary-lbl">New EMI</span><span class="export-summary-val" style="color:var(--blue)">${newEmi}</span></div>
          <div class="export-summary-item"><span class="export-summary-lbl">Lifetime Interest</span><span class="export-summary-val">${lifeInt}</span></div>
        `;
      }
    } else {
      if (subTitle) subTitle.textContent = 'Home vs Car vs Personal Loan Cost Comparison';
      const p = document.getElementById('cl-p-i')?.value || '3000000';
      const t = document.getElementById('cl-t-i')?.value || '20';
      if (summaryBox) {
        summaryBox.innerHTML = `
          <div class="export-summary-item"><span class="export-summary-lbl">Loan Amount</span><span class="export-summary-val">${fmt(+p)}</span></div>
          <div class="export-summary-item"><span class="export-summary-lbl">Tenure</span><span class="export-summary-val">${t} Years</span></div>
          <div class="export-summary-item"><span class="export-summary-lbl">Categories</span><span class="export-summary-val">Home · Car · Personal</span></div>
        `;
      }
    }
  } else if (activeTab === 'investments') {
    if (subTitle) subTitle.textContent = 'Investment Growth Matrix (FD, RD, Lumpsum & Multi-Asset)';
    if (summaryBox) {
      summaryBox.innerHTML = `
        <div class="export-summary-item"><span class="export-summary-lbl">Instrument</span><span class="export-summary-val">Investment Suite</span></div>
        <div class="export-summary-item"><span class="export-summary-lbl">Coverage</span><span class="export-summary-val">FD · RD · Lumpsum</span></div>
      `;
    }
  } else if (activeTab === 'avg') {
    if (subTitle) subTitle.textContent = 'Portfolio Tranche Position & Average Cost Matrix';
    const totTag = document.getElementById('avg-total-tag')?.textContent || 'Portfolio Tranches';
    if (summaryBox) {
      summaryBox.innerHTML = `
        <div class="export-summary-item"><span class="export-summary-lbl">Asset Class</span><span class="export-summary-val">${avgType.toUpperCase()}</span></div>
        <div class="export-summary-item"><span class="export-summary-lbl">Tranches</span><span class="export-summary-val">${totTag}</span></div>
      `;
    }
  }

  if (modal) modal.classList.add('active');
}

function closeExportModal(e) {
  if (e && e.target !== document.getElementById('exportModal') && !e.target.closest('button')) return;
  const modal = document.getElementById('exportModal');
  if (modal) modal.classList.remove('active');
}

function setExportEmiMode(mode) {
  emiMode = mode;
  document.getElementById('export-pill-yr')?.classList.toggle('active', mode === 'yr');
  document.getElementById('export-pill-mo')?.classList.toggle('active', mode === 'mo');
  document.querySelectorAll('#tab-emi .toggle-pill .pill-btn').forEach((b, idx) => {
    b.classList.toggle('active', (mode === 'yr' && idx === 0) || (mode === 'mo' && idx === 1));
  });
  ce();
  showToast(mode === 'yr' ? 'Yearly Breakdown selected' : 'Monthly Details selected');
}

function doExportCSV() {
  const activeTab = getActiveTabKey();
  if (activeTab === 'emi') exportEmiCSV();
  else if (activeTab === 'sip') exportSipCSV();
  else if (activeTab === 'compare-loan') exportLoanCompareCSV();
  else if (activeTab === 'investments') exportInvestCSV();
  else if (activeTab === 'avg') exportAvgCSV();
  closeExportModal();
}

function downloadCSV(csvContent, filename) {
  // \uFEFF UTF-8 BOM ensures Excel and Numbers render ₹ and Unicode symbols accurately
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Downloaded ' + filename);
}

function exportEmiCSV() {
  const rows = document.querySelectorAll('#e-tbody tr');
  if (rows.length === 0) {
    showToast('No repayment schedule to export');
    return;
  }
  const p = document.getElementById('ep-i')?.value || '0';
  const r = document.getElementById('er-i')?.value || '0';
  const yr = document.getElementById('eyr-i')?.value || '0';
  const emi = document.getElementById('e-emi')?.textContent || '';
  const int = document.getElementById('e-int')?.textContent || '';
  const tot = document.getElementById('e-tot')?.textContent || '';

  let csv = 'EMI & Finance Calculator - Repayment Schedule\n';
  csv += `Generated On,"${new Date().toLocaleString(currentCurrency.locale)}"\n`;
  csv += `Loan Amount,"${fmt(+p)}"\n`;
  csv += `Interest Rate,"${r}% p.a."\n`;
  csv += `Tenure,"${yr} Years"\n`;
  csv += `Monthly EMI,"${emi}"\n`;
  csv += `Total Interest,"${int}"\n`;
  csv += `Total Outflow,"${tot}"\n\n`;

  csv += 'Period,Principal Paid,Interest Paid,Total Payment,Remaining Balance\n';
  rows.forEach(row => {
    const cols = [...row.querySelectorAll('td')].map(td => `"${td.textContent.trim().replace(/"/g, '""')}"`);
    csv += cols.join(',') + '\n';
  });
  downloadCSV(csv, `loan-emi-schedule-${emiMode === 'yr' ? 'yearly' : 'monthly'}.csv`);
}

function exportSipCSV() {
  const rows = document.querySelectorAll('#s-tbody tr');
  if (rows.length === 0) {
    showToast('No SIP schedule to export');
    return;
  }
  const sa = document.getElementById('sa-i')?.value || '0';
  const sr = document.getElementById('sr-i')?.value || '0';
  const st = document.getElementById('st-i')?.value || '0';
  const inv = document.getElementById('s-inv')?.textContent || '';
  const gain = document.getElementById('s-ret')?.textContent || '';
  const tot = document.getElementById('s-tot')?.textContent || '';

  let csv = 'SIP Wealth Accumulation Schedule\n';
  csv += `Generated On,"${new Date().toLocaleString(currentCurrency.locale)}"\n`;
  csv += `Monthly Investment,"${fmt(+sa)}"\n`;
  csv += `Expected Return Rate,"${sr}% p.a."\n`;
  csv += `Investment Horizon,"${st} Years"\n`;
  csv += `Total Invested,"${inv}"\n`;
  csv += `Estimated Gains,"${gain}"\n`;
  csv += `Final Corpus,"${tot}"\n\n`;

  csv += 'Year,Deposited (Year),Cumulative Invested,Total Portfolio Value,Accrued Gains\n';
  rows.forEach(row => {
    const cols = [...row.querySelectorAll('td')].map(td => `"${td.textContent.trim().replace(/"/g, '""')}"`);
    csv += cols.join(',') + '\n';
  });
  downloadCSV(csv, 'sip-wealth-growth.csv');
}

function exportLoanCompareCSV() {
  if (currentLoansSub === 'refinance') {
    const rows = document.querySelectorAll('#bt-schedule-tbody tr');
    if (rows.length === 0) { showToast('No refinance schedule to export'); return; }
    const p = document.getElementById('bt-p-i')?.value || '0';
    let csv = 'Loan Balance Transfer & Refinance Schedule\n';
    csv += `Generated On,"${new Date().toLocaleString(currentCurrency.locale)}"\n`;
    csv += `Outstanding Balance,"${fmt(+p)}"\n`;
    csv += `Net Lifetime Savings,"${document.getElementById('bt-net-savings')?.textContent || ''}"\n\n`;
    csv += 'Year,Current Bank Outflow,New Bank Outflow,Annual Cash Saved,Cumulative Savings\n';
    rows.forEach(row => {
      const cols = [...row.querySelectorAll('td')].map(td => `"${td.textContent.trim().replace(/"/g, '""')}"`);
      csv += cols.join(',') + '\n';
    });
    downloadCSV(csv, 'balance-transfer-schedule.csv');
    return;
  }
  if (currentLoansSub === 'topup') {
    const rows = document.querySelectorAll('#tu-schedule-tbody tr');
    if (rows.length === 0) { showToast('No top-up schedule to export'); return; }
    let csv = 'Loan Top-Up & Restructure Schedule\n';
    csv += `Generated On,"${new Date().toLocaleString(currentCurrency.locale)}"\n`;
    csv += `Consolidated EMI,"${document.getElementById('tu-new-emi')?.textContent || ''}"\n`;
    csv += `New Total Debt,"${document.getElementById('tu-total-debt')?.textContent || ''}"\n\n`;
    csv += 'Year,Phase / Status,Opening Balance,EMI Outflow,Principal Repaid,Interest Paid,Closing Balance\n';
    rows.forEach(row => {
      const cols = [...row.querySelectorAll('td')].map(td => `"${td.textContent.trim().replace(/"/g, '""')}"`);
      csv += cols.join(',') + '\n';
    });
    downloadCSV(csv, 'loan-topup-schedule.csv');
    return;
  }

  const rows1 = document.querySelectorAll('#loan-cmp-tbody tr');
  const rows2 = document.querySelectorAll('#loan-cmp-year-tbody tr');
  const p = document.getElementById('cl-p-i')?.value || '0';
  const t = document.getElementById('cl-t-i')?.value || '0';

  let csv = 'Side-by-Side Loan Cost Comparison\n';
  csv += `Generated On,"${new Date().toLocaleString(currentCurrency.locale)}"\n`;
  csv += `Loan Principal,"${fmt(+p)}"\n`;
  csv += `Tenure,"${t} Years"\n\n`;

  csv += 'Loan Category,Interest Rate,Monthly EMI,Total Interest,Total Outflow,Interest Burden %\n';
  rows1.forEach(row => {
    const cols = [...row.querySelectorAll('td')].map(td => `"${td.textContent.trim().replace(/"/g, '""')}"`);
    csv += cols.join(',') + '\n';
  });

  if (rows2.length > 0) {
    csv += '\nYear-Wise Interest Comparison\n';
    csv += 'Year,Home Loan,Car Loan,Personal Loan,Cheapest Choice\n';
    rows2.forEach(row => {
      const cols = [...row.querySelectorAll('td')].map(td => `"${td.textContent.trim().replace(/"/g, '""')}"`);
      csv += cols.join(',') + '\n';
    });
  }
  downloadCSV(csv, 'loan-comparison-matrix.csv');
}

function exportInvestCSV() {
  const rows = document.querySelectorAll('#cmp-tbody tr');
  const p = document.getElementById('ca-i')?.value || '0';
  const t = document.getElementById('ct-i')?.value || '0';

  let csv = 'Investment Suite - Instruments Comparison\n';
  csv += `Generated On,"${new Date().toLocaleString(currentCurrency.locale)}"\n`;
  csv += `Investment Corpus,"${fmt(+p)}"\n`;
  csv += `Time Period,"${t} Years"\n\n`;

  csv += 'Instrument,Total Invested,Estimated Returns,Final Corpus,Historical Rate\n';
  rows.forEach(row => {
    const cols = [...row.querySelectorAll('td')].map(td => `"${td.textContent.trim().replace(/"/g, '""')}"`);
    csv += cols.join(',') + '\n';
  });
  downloadCSV(csv, 'investment-instruments-comparison.csv');
}

function exportAvgCSV() {
  const rows = document.querySelectorAll('#avg-tbody tr');
  if (rows.length === 0) {
    showToast('No trade tranches to export');
    return;
  }
  const cmpVal = document.getElementById('avg-cmp')?.value || '0';
  let csv = 'Portfolio Average Calculator Report\n';
  csv += `Generated On,"${new Date().toLocaleString(currentCurrency.locale)}"\n`;
  csv += `Asset Category,"${avgType.toUpperCase()}"\n`;
  if (+cmpVal > 0) csv += `Current Market Price (CMP),"${fmt(+cmpVal)}"\n`;
  csv += `\n#,Quantity / Units,Buy Price (${currentCurrency.symbol}),Total Invested,Portfolio Weight,P&L at CMP\n`;

  rows.forEach(row => {
    const cols = [...row.querySelectorAll('td')].map(td => `"${td.textContent.trim().replace(/"/g, '""')}"`);
    csv += cols.join(',') + '\n';
  });
  const tfootRow = document.querySelector('#avg-tfoot tr');
  if (tfootRow) {
    const cols = [...tfootRow.querySelectorAll('td')].map(td => `"${td.textContent.trim().replace(/"/g, '""')}"`);
    csv += cols.join(',') + '\n';
  }
  downloadCSV(csv, `${avgType}-portfolio-average.csv`);
}

function copyTableToClipboard() {
  const activeTab = getActiveTabKey();
  let tableSelector = '#e-tbody';
  if (activeTab === 'sip') tableSelector = '#s-tbody';
  else if (activeTab === 'compare-loan') {
    tableSelector = currentLoansSub === 'refinance' ? '#bt-schedule-tbody'
      : currentLoansSub === 'topup' ? '#tu-schedule-tbody' : '#loan-cmp-tbody';
  }
  else if (activeTab === 'investments') tableSelector = '#cmp-tbody';
  else if (activeTab === 'avg') tableSelector = '#avg-tbody';

  const table = document.querySelector(tableSelector)?.closest('table');
  if (!table) {
    showToast('No active table to copy');
    return;
  }

  let tsv = '';
  // Extract headers
  const headers = [...table.querySelectorAll('thead th')].map(th => th.textContent.trim());
  if (headers.length > 0) tsv += headers.join('\t') + '\n';

  // Extract body rows
  const rows = table.querySelectorAll('tbody tr');
  rows.forEach(row => {
    const cells = [...row.querySelectorAll('td')].map(td => td.textContent.trim().replace(/[\r\n\t]+/g, ' '));
    tsv += cells.join('\t') + '\n';
  });

  // Extract foot if present
  const foot = table.querySelector('tfoot tr');
  if (foot) {
    const cells = [...foot.querySelectorAll('td')].map(td => td.textContent.trim().replace(/[\r\n\t]+/g, ' '));
    tsv += cells.join('\t') + '\n';
  }

  copyTextSafe(tsv, 'Table copied! Paste directly into Excel (Ctrl+V)');
  closeExportModal();
}

function copyTextSafe(text, successMsg) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(successMsg);
    }).catch(() => {
      execFallbackCopy(text, successMsg);
    });
  } else {
    execFallbackCopy(text, successMsg);
  }
}

// Fallback clipboard copying for legacy browsers where navigator.clipboard is unavailable
// Note: document.execCommand('copy') is deprecated in modern specifications but retained here solely as an offline/legacy fallback
function execFallbackCopy(text, successMsg) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '-9999px';
    ta.setAttribute('readonly', '');
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    if (ok) {
      showToast(successMsg);
    } else {
      showToast('Clipboard access restricted');
    }
  } catch (err) {
    showToast('Clipboard not supported');
  }
}

function copySummaryText() {
  const activeTab = getActiveTabKey();
  let text = '';
  if (activeTab === 'emi') {
    const p = document.getElementById('ep-i')?.value || '0';
    const r = document.getElementById('er-i')?.value || '0';
    const yr = document.getElementById('eyr-i')?.value || '0';
    const emi = document.getElementById('e-emi')?.textContent || '';
    const int = document.getElementById('e-int')?.textContent || '';
    const tot = document.getElementById('e-tot')?.textContent || '';
    text = `🏠 Loan EMI Calculation Summary:\n• Loan Amount: ${fmt(+p)}\n• Rate: ${r}% p.a.\n• Tenure: ${yr} Years\n• Monthly EMI: ${emi}\n• Total Interest: ${int}\n• Total Outflow: ${tot}\n\nCalculated with EMI & Finance Calculator`;
  } else if (activeTab === 'sip') {
    const sa = document.getElementById('sa-i')?.value || '0';
    const sr = document.getElementById('sr-i')?.value || '0';
    const st = document.getElementById('st-i')?.value || '0';
    const inv = document.getElementById('s-inv')?.textContent || '';
    const gain = document.getElementById('s-ret')?.textContent || '';
    const tot = document.getElementById('s-tot')?.textContent || '';
    text = `📈 SIP Investment Estimate:\n• Monthly: ${fmt(+sa)}\n• Return: ${sr}% p.a.\n• Horizon: ${st} Years\n• Total Invested: ${inv}\n• Accrued Gains: ${gain}\n• Final Corpus: ${tot}\n\nCalculated with EMI & Finance Calculator`;
  } else if (activeTab === 'compare-loan') {
    if (currentLoansSub === 'refinance') {
      text = `🔄 Balance Transfer Summary:\n• Net Savings: ${document.getElementById('bt-net-savings')?.textContent || ''}\n• Monthly Saved: ${document.getElementById('bt-monthly-savings')?.textContent || ''}\n• Break-Even: ${document.getElementById('bt-breakeven')?.textContent || ''}\n\nCalculated with EMI & Finance Calculator`;
    } else if (currentLoansSub === 'topup') {
      text = `📈 Loan Top-Up Summary:\n• Consolidated EMI: ${document.getElementById('tu-new-emi')?.textContent || ''}\n• Total Debt: ${document.getElementById('tu-total-debt')?.textContent || ''}\n• Lifetime Interest: ${document.getElementById('tu-hero-lifetime-int')?.textContent || ''}\n\nCalculated with EMI & Finance Calculator`;
    } else {
      const p = document.getElementById('cl-p-i')?.value || '0';
      const t = document.getElementById('cl-t-i')?.value || '0';
      text = `🏦 Loan Comparison Summary:\n• Principal: ${fmt(+p)}\n• Tenure: ${t} Years\n• Comparing Home, Car & Personal Loans\n\nCalculated with EMI & Finance Calculator`;
    }
  } else {
    text = `📊 Financial Calculation Report from EMI & Finance Calculator: ${window.location.href}`;
  }

  copyTextSafe(text, 'Summary copied to clipboard!');
  closeExportModal();
}

function triggerPrint(tabKey) {
  closeExportModal();
  const activeTab = tabKey || getActiveTabKey();
  if (tabKey) switchTab(tabKey);

  // Set date
  const now = new Date();
  const dateStr = now.toLocaleDateString(currentCurrency.locale, { day: '2-digit', month: 'short', year: 'numeric' }) +
    ', ' + now.toLocaleTimeString(currentCurrency.locale, { hour: '2-digit', minute: '2-digit' });
  const dateEl = document.getElementById('print-header-date');
  if (dateEl) dateEl.textContent = dateStr;

  const subTitleEl = document.getElementById('print-header-subtitle');
  const summaryBox = document.getElementById('print-header-summary');
  if (summaryBox) {
    if (activeTab === 'emi') {
      if (subTitleEl) subTitleEl.textContent = 'Loan EMI Repayment Schedule & Prepayment Breakdown';
      const p = document.getElementById('ep-i')?.value || '0';
      const r = document.getElementById('er-i')?.value || '0';
      const yr = document.getElementById('eyr-i')?.value || '0';
      const emi = document.getElementById('e-emi')?.textContent || fmt(0);
      const int = document.getElementById('e-int')?.textContent || fmt(0);
      const tot = document.getElementById('e-tot')?.textContent || fmt(0);
      summaryBox.innerHTML = `
        <div><div style="font-size:7pt;color:#6b7280;text-transform:uppercase">Loan Amount</div><div style="font-size:10pt;font-weight:800">${fmt(+p)}</div></div>
        <div><div style="font-size:7pt;color:#6b7280;text-transform:uppercase">Interest Rate</div><div style="font-size:10pt;font-weight:800">${r}% p.a.</div></div>
        <div><div style="font-size:7pt;color:#6b7280;text-transform:uppercase">Tenure</div><div style="font-size:10pt;font-weight:800">${yr} Years</div></div>
        <div><div style="font-size:7pt;color:#6b7280;text-transform:uppercase">Monthly EMI</div><div style="font-size:10pt;font-weight:800;color:#00b386">${emi}</div></div>
        <div><div style="font-size:7pt;color:#6b7280;text-transform:uppercase">Total Interest</div><div style="font-size:10pt;font-weight:800;color:#e8645a">${int}</div></div>
        <div><div style="font-size:7pt;color:#6b7280;text-transform:uppercase">Total Outflow</div><div style="font-size:10pt;font-weight:800">${tot}</div></div>
      `;
    } else if (activeTab === 'sip') {
      if (subTitleEl) subTitleEl.textContent = 'SIP Wealth Accumulation & Compound Growth Schedule';
      const sa = document.getElementById('sa-i')?.value || '0';
      const sr = document.getElementById('sr-i')?.value || '0';
      const st = document.getElementById('st-i')?.value || '0';
      const inv = document.getElementById('s-inv')?.textContent || fmt(0);
      const gain = document.getElementById('s-ret')?.textContent || fmt(0);
      const tot = document.getElementById('s-tot')?.textContent || fmt(0);
      summaryBox.innerHTML = `
        <div><div style="font-size:7pt;color:#6b7280;text-transform:uppercase">Monthly Deposit</div><div style="font-size:10pt;font-weight:800">${fmt(+sa)}</div></div>
        <div><div style="font-size:7pt;color:#6b7280;text-transform:uppercase">Expected Return</div><div style="font-size:10pt;font-weight:800">${sr}% p.a.</div></div>
        <div><div style="font-size:7pt;color:#6b7280;text-transform:uppercase">Time Horizon</div><div style="font-size:10pt;font-weight:800">${st} Years</div></div>
        <div><div style="font-size:7pt;color:#6b7280;text-transform:uppercase">Total Invested</div><div style="font-size:10pt;font-weight:800">${inv}</div></div>
        <div><div style="font-size:7pt;color:#6b7280;text-transform:uppercase">Accrued Gains</div><div style="font-size:10pt;font-weight:800;color:#00b386">${gain}</div></div>
        <div><div style="font-size:7pt;color:#6b7280;text-transform:uppercase">Final Corpus</div><div style="font-size:10pt;font-weight:800;color:#00b386">${tot}</div></div>
      `;
    } else if (activeTab === 'compare-loan') {
      if (subTitleEl) subTitleEl.textContent = 'Side-by-Side Loan Cost Comparison (Home vs Car vs Personal)';
      const p = document.getElementById('cl-p-i')?.value || '0';
      const t = document.getElementById('cl-t-i')?.value || '0';
      summaryBox.innerHTML = `
        <div><div style="font-size:7pt;color:#6b7280;text-transform:uppercase">Loan Amount</div><div style="font-size:10pt;font-weight:800">${fmt(+p)}</div></div>
        <div><div style="font-size:7pt;color:#6b7280;text-transform:uppercase">Tenure</div><div style="font-size:10pt;font-weight:800">${t} Years</div></div>
        <div><div style="font-size:7pt;color:#6b7280;text-transform:uppercase">Report Scope</div><div style="font-size:10pt;font-weight:800">3 Categories Analyzed</div></div>
      `;
    } else if (activeTab === 'investments') {
      if (subTitleEl) subTitleEl.textContent = 'Investment Performance & Multi-Asset Growth Matrix';
      summaryBox.innerHTML = `
        <div><div style="font-size:7pt;color:#6b7280;text-transform:uppercase">Report Type</div><div style="font-size:10pt;font-weight:800">Investment Suite Comparison</div></div>
        <div><div style="font-size:7pt;color:#6b7280;text-transform:uppercase">Coverage</div><div style="font-size:10pt;font-weight:800">FD · RD · Lumpsum</div></div>
      `;
    } else if (activeTab === 'avg') {
      if (subTitleEl) subTitleEl.textContent = 'Portfolio Tranche Position & Cost Averaging Statement';
      const totTag = document.getElementById('avg-total-tag')?.textContent || 'Buy history';
      summaryBox.innerHTML = `
        <div><div style="font-size:7pt;color:#6b7280;text-transform:uppercase">Asset Category</div><div style="font-size:10pt;font-weight:800">${avgType.toUpperCase()}</div></div>
        <div><div style="font-size:7pt;color:#6b7280;text-transform:uppercase">Tranches</div><div style="font-size:10pt;font-weight:800">${totTag}</div></div>
      `;
    }
  }

  // Small timeout to allow DOM changes and modal closing to render before print dialog
  setTimeout(() => {
    window.print();
  }, 120);
}

// Global Escape key listener to dismiss open sheets/modals
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeExportModal();
    const inst = document.getElementById('installModal');
    if (inst) inst.classList.remove('active');
  }
});

function shareCurrentCalc() {
  const activeTab = getActiveTabKey();
  let shareText = '';
  if (activeTab === 'emi') {
    const p = document.getElementById('ep-i')?.value || '0';
    const r = document.getElementById('er-i')?.value || '0';
    const yr = document.getElementById('eyr-i')?.value || '0';
    const emi = document.getElementById('e-emi')?.textContent || '';
    const int = document.getElementById('e-int')?.textContent || '';
    shareText = `🏠 Loan EMI Calculation:\nLoan Amount: ${fmt(+p)}\nRate: ${r}% p.a.\nTenure: ${yr} Years\n\nMonthly EMI: ${emi}\nTotal Interest: ${int}\n\nCalculated with EMI & Finance Calculator`;
  } else if (activeTab === 'sip') {
    const sa = document.getElementById('sa-i')?.value || '0';
    const sr = document.getElementById('sr-i')?.value || '0';
    const st = document.getElementById('st-i')?.value || '0';
    const tot = document.getElementById('s-tot')?.textContent || '';
    shareText = `📈 SIP Investment Estimate:\nMonthly: ${fmt(+sa)}\nExpected Return: ${sr}% p.a.\nTenure: ${st} Years\n\nTotal Corpus: ${tot}\n\nCalculated with EMI & Finance Calculator`;
  } else {
    shareText = `Check out this financial calculator app: ${window.location.href}`;
  }

  if (navigator.share) {
    navigator.share({
      title: 'EMI & Financial Calculation',
      text: shareText,
      url: window.location.href
    }).catch(() => {});
  } else {
    copyTextSafe(shareText, 'Summary copied to clipboard!');
  }
}

// ─── DARK / LIGHT THEME ───
// Dark is the DEFAULT (no attribute or data-theme="dark").
// Light mode is applied via data-theme="light" override.
function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  const target = current === 'light' ? 'dark' : 'light';
  setTheme(target);
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const sun = document.querySelector('.sun-icon');
  const moon = document.querySelector('.moon-icon');
  const meta = document.getElementById('theme-color-meta');
  if (theme === 'light') {
    // Light mode: show sun icon (to switch back to dark)
    if (sun) sun.style.display = 'block';
    if (moon) moon.style.display = 'none';
    if (meta) meta.setAttribute('content', '#f1f5f9');
  } else {
    // Dark mode (default): show moon icon (to switch to light)
    if (sun) sun.style.display = 'none';
    if (moon) moon.style.display = 'block';
    if (meta) meta.setAttribute('content', '#050b18');
  }
  localStorage.setItem('emi_theme', theme);
  // Refresh slider fills after theme change
  setTimeout(() => document.querySelectorAll('input[type=range]').forEach(sl => updateSliderFill(sl)), 50);
}

// ─── IOS INSTALL GUIDE MODAL ───
function showInstallGuide() {
  document.getElementById('installModal').classList.add('active');
}
function closeInstallGuide(e) {
  // Only close if clicking the backdrop overlay itself (not the sheet content)
  if (e && e.target !== document.getElementById('installModal')) return;
  document.getElementById('installModal').classList.remove('active');
}

// Show prompt on mobile iOS if not standalone
const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
const isStandalone = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches;
if (isIos && !isStandalone && !sessionStorage.getItem('ios_guide_dismissed')) {
  setTimeout(() => {
    showInstallGuide();
    sessionStorage.setItem('ios_guide_dismissed', 'true');
  }, 3500);
}

// ─── LOCAL STORAGE PERSISTENCE (DEBOUNCED & INSTANT ON UNLOAD) ───
let _savePrefTimer = null;
let _isRestoring = false;

function setValAndSlider(inpId, slId, val) {
  if (val === undefined || val === null || val === '') return;
  const inp = document.getElementById(inpId);
  const sl = document.getElementById(slId);
  if (inp) inp.value = val;
  if (sl) sl.value = val;
}

function getPreferencesPayload() {
  return {
    // Navigation
    activeTab: typeof getActiveTabKey === 'function' ? getActiveTabKey() : 'emi',
    investSub: typeof currentInvestSub !== 'undefined' ? currentInvestSub : 'compare',
    loansSub: typeof currentLoansSub !== 'undefined' ? currentLoansSub : 'compare',

    // Tab 1: EMI
    loanType: typeof currentLoanType !== 'undefined' ? currentLoanType : 'home',
    ep: document.getElementById('ep-i')?.value,
    er: document.getElementById('er-i')?.value,
    eyr: document.getElementById('eyr-i')?.value,
    emo: document.getElementById('emo-i')?.value,
    prepayMonthly: document.getElementById('prepay-monthly')?.value,
    prepayYearly: document.getElementById('prepay-yearly')?.value,
    prepayOpen: document.getElementById('prepay-accordion')?.classList.contains('active') || false,
    userSalary: document.getElementById('user-salary-inp')?.value,
    taxSlab: typeof currentTaxSlab !== 'undefined' ? currentTaxSlab : 30,
    emiMode: typeof emiMode !== 'undefined' ? emiMode : 'yr',

    // Tab 2: SIP
    sa: document.getElementById('sa-i')?.value,
    sr: document.getElementById('sr-i')?.value,
    st: document.getElementById('st-i')?.value,
    ss: document.getElementById('ss-i')?.value,

    // Tab 3: Compare Loans, Balance Transfer & Top-Up
    clP: document.getElementById('cl-p-i')?.value,
    clT: document.getElementById('cl-t-i')?.value,
    clR1: document.getElementById('cl-r1-i')?.value,
    clR2: document.getElementById('cl-r2-i')?.value,
    clR3: document.getElementById('cl-r3-i')?.value,
    btP: document.getElementById('bt-p-i')?.value,
    btT: document.getElementById('bt-t-i')?.value,
    btR1: document.getElementById('bt-r1-i')?.value,
    btR2: document.getElementById('bt-r2-i')?.value,
    btFee: document.getElementById('bt-fee-i')?.value,
    btFeeType: document.querySelector('.fee-type-btn.active')?.dataset.btFeeType || 'pct',
    tuP: document.getElementById('tu-p-i')?.value,
    tuR: document.getElementById('tu-r-i')?.value,
    tuT: document.getElementById('tu-t-i')?.value,
    tuElapsed: document.getElementById('tu-elapsed-i')?.value,
    tuElapsedUnit: typeof tuElapsedUnit !== 'undefined' ? tuElapsedUnit : 'yr',
    tuAmt: document.getElementById('tu-amt-i')?.value,
    tuRate: document.getElementById('tu-rate-i')?.value,
    tuNewTenure: document.getElementById('tu-newtenure-i')?.value,

    // Tab 4: Investment Suite
    ca: document.getElementById('ca-i')?.value,
    ct: document.getElementById('ct-i')?.value,
    la: document.getElementById('la-i')?.value,
    lr: document.getElementById('lr-i')?.value,
    lt: document.getElementById('lt-i')?.value,
    li: document.getElementById('li-i')?.value,
    fp: document.getElementById('fp-i')?.value,
    fr: document.getElementById('fr-i')?.value,
    ft: document.getElementById('ft-i')?.value,
    fdc: typeof fdc !== 'undefined' ? fdc : 4,
    ra: document.getElementById('ra-i')?.value,
    rr: document.getElementById('rr-i')?.value,
    rt: document.getElementById('rt-i')?.value,

    // Tab 5: Stock & Crypto Average
    avgType: typeof avgType !== 'undefined' ? avgType : 'stock',
    avgCmp: document.getElementById('avg-cmp')?.value,
    avgRows: typeof getAllAvgRowInputs === 'function' ? getAllAvgRowInputs() : []
  };
}

function savePreferencesNow() {
  if (_isRestoring) return;
  clearTimeout(_savePrefTimer);
  _savePrefTimer = null;
  try {
    const data = getPreferencesPayload();
    localStorage.setItem('emi_calc_data', JSON.stringify(data));
  } catch(e) {}
}

function savePreferences() {
  if (_isRestoring) return;
  clearTimeout(_savePrefTimer);
  _savePrefTimer = setTimeout(savePreferencesNow, 150);
}

function resetAllPreferences() {
  if (confirm('Reset all calculator values to default?')) {
    localStorage.removeItem('emi_calc_data');
    location.reload();
  }
}

function restorePreferences() {
  _isRestoring = true;
  try {
    const savedTheme = localStorage.getItem('emi_theme');
    if (savedTheme) {
      setTheme(savedTheme);
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      setTheme('light');
    } else {
      setTheme('dark'); // Dark is default
    }

    const raw = localStorage.getItem('emi_calc_data');
    if (raw) {
      const d = JSON.parse(raw);

      // 1. EMI Tab
      if (d.loanType) {
        currentLoanType = d.loanType;
        document.querySelectorAll('#tab-emi .chip-row .chip').forEach(b => {
          const isMatch = (d.loanType === 'home' && b.textContent.includes('Home')) ||
                          (d.loanType === 'car' && b.textContent.includes('Car')) ||
                          (d.loanType === 'personal' && b.textContent.includes('Personal'));
          b.classList.toggle('active', isMatch);
        });
      }

      setValAndSlider('ep-i', 'ep-s', d.ep);
      setValAndSlider('er-i', 'er-s', d.er);
      setValAndSlider('eyr-i', 'eyr-s', d.eyr);
      setValAndSlider('emo-i', 'emo-s', d.emo);

      const pm = document.getElementById('prepay-monthly');
      if (pm && d.prepayMonthly !== undefined) pm.value = d.prepayMonthly;
      const py = document.getElementById('prepay-yearly');
      if (py && d.prepayYearly !== undefined) py.value = d.prepayYearly;

      if (d.prepayOpen) {
        const acc = document.getElementById('prepay-accordion');
        if (acc) {
          acc.classList.add('active');
          acc.querySelector('.accordion-header')?.setAttribute('aria-expanded', 'true');
        }
      }

      const salEl = document.getElementById('user-salary-inp');
      if (salEl && d.userSalary !== undefined) salEl.value = d.userSalary;

      if (d.taxSlab) {
        currentTaxSlab = parseInt(d.taxSlab, 10) || 30;
        document.querySelectorAll('.tax-slab-chip').forEach(c => {
          c.classList.toggle('active', c.textContent.includes(String(currentTaxSlab)));
        });
      }

      if (d.emiMode) {
        emiMode = d.emiMode;
        document.querySelectorAll('#tab-emi .toggle-pill .pill-btn').forEach(b => {
          const isYr = d.emiMode === 'yr' && b.textContent.includes('Year');
          const isMo = d.emiMode === 'mo' && b.textContent.includes('Month');
          const isAct = isYr || isMo;
          b.classList.toggle('active', isAct);
          b.setAttribute('aria-selected', isAct ? 'true' : 'false');
        });
      }

      // 2. SIP Tab
      setValAndSlider('sa-i', 'sa-s', d.sa);
      setValAndSlider('sr-i', 'sr-s', d.sr);
      setValAndSlider('st-i', 'st-s', d.st);
      setValAndSlider('ss-i', 'ss-s', d.ss);

      // 3. Compare Loans, Refinance & Top-Up Tab
      setValAndSlider('cl-p-i', 'cl-p-s', d.clP);
      setValAndSlider('cl-t-i', 'cl-t-s', d.clT);
      if (d.clR1 !== undefined) { const el = document.getElementById('cl-r1-i'); if (el) el.value = d.clR1; }
      if (d.clR2 !== undefined) { const el = document.getElementById('cl-r2-i'); if (el) el.value = d.clR2; }
      if (d.clR3 !== undefined) { const el = document.getElementById('cl-r3-i'); if (el) el.value = d.clR3; }

      setValAndSlider('bt-p-i', 'bt-p-s', d.btP);
      setValAndSlider('bt-t-i', 'bt-t-s', d.btT);
      setValAndSlider('bt-r1-i', 'bt-r1-s', d.btR1);
      setValAndSlider('bt-r2-i', 'bt-r2-s', d.btR2);
      if (d.btFeeType) {
        document.querySelectorAll('.fee-type-btn[data-bt-fee-type]').forEach(btn => {
          btn.classList.toggle('active', btn.dataset.btFeeType === d.btFeeType);
        });
        const pfx = document.getElementById('bt-fee-pfx');
        const sfx = document.getElementById('bt-fee-sfx');
        if (pfx) pfx.style.display = d.btFeeType === 'flat' ? 'flex' : 'none';
        if (sfx) sfx.style.display = d.btFeeType === 'pct' ? 'flex' : 'none';
      }
      if (d.btFee !== undefined) { const el = document.getElementById('bt-fee-i'); if (el) el.value = d.btFee; }

      setValAndSlider('tu-p-i', 'tu-p-s', d.tuP);
      setValAndSlider('tu-r-i', 'tu-r-s', d.tuR);
      setValAndSlider('tu-t-i', 'tu-t-s', d.tuT);
      if (d.tuElapsedUnit === 'mo' || d.tuElapsedUnit === 'yr') {
        tuElapsedUnit = d.tuElapsedUnit;
        document.getElementById('tu-elapsed-unit-yr')?.classList.toggle('active', tuElapsedUnit === 'yr');
        document.getElementById('tu-elapsed-unit-mo')?.classList.toggle('active', tuElapsedUnit === 'mo');
      }
      setValAndSlider('tu-elapsed-i', 'tu-elapsed-s', d.tuElapsed);
      setValAndSlider('tu-amt-i', 'tu-amt-s', d.tuAmt);
      setValAndSlider('tu-rate-i', 'tu-rate-s', d.tuRate);
      setValAndSlider('tu-newtenure-i', 'tu-newtenure-s', d.tuNewTenure);
      if (d.loansSub) {
        const lChip = document.querySelector(`#tab-compare-loan .subnav-pills .chip[data-val="${d.loansSub}"]`);
        switchLoansSub(d.loansSub, lChip);
      }

      // 4. Investment Suite Tab
      setValAndSlider('ca-i', 'ca-s', d.ca);
      setValAndSlider('ct-i', 'ct-s', d.ct);
      setValAndSlider('la-i', 'la-s', d.la);
      setValAndSlider('lr-i', 'lr-s', d.lr);
      setValAndSlider('lt-i', 'lt-s', d.lt);
      setValAndSlider('li-i', 'li-s', d.li);
      setValAndSlider('fp-i', 'fp-s', d.fp);
      setValAndSlider('fr-i', 'fr-s', d.fr);
      setValAndSlider('ft-i', 'ft-s', d.ft);
      setValAndSlider('ra-i', 'ra-s', d.ra);
      setValAndSlider('rr-i', 'rr-s', d.rr);
      setValAndSlider('rt-i', 'rt-s', d.rt);

      if (d.fdc) {
        fdc = parseInt(d.fdc, 10) || 4;
        document.querySelectorAll('#invest-sub-fd .chip-row .chip').forEach(b => {
          const match = (fdc === 1 && b.textContent.includes('Annual')) ||
                        (fdc === 2 && b.textContent.includes('Half-Yearly')) ||
                        (fdc === 4 && b.textContent.includes('Quarterly')) ||
                        (fdc === 12 && b.textContent.includes('Monthly'));
          b.classList.toggle('active', match);
        });
      }

      if (d.investSub) {
        currentInvestSub = d.investSub;
        const chip = document.querySelector(`#tab-investments .subnav-pills .chip[data-val="${d.investSub}"]`);
        if (chip) {
          switchInvestSub(d.investSub, chip);
        } else {
          switchInvestSub(d.investSub);
        }
      }

      // 5. Stock Average Tab
      if (d.avgType) {
        avgType = d.avgType;
        document.querySelectorAll('#tab-avg .chip').forEach(b => {
          const isMatch = (avgType === 'stock' && b.textContent.includes('Stock')) ||
                          (avgType === 'mf' && b.textContent.includes('Mutual')) ||
                          (avgType === 'crypto' && b.textContent.includes('Crypto'));
          b.classList.toggle('active', isMatch);
        });
        if (avgLabels[avgType]) {
          const colLbl = document.getElementById('avg-lbl-col1');
          if (colLbl) colLbl.textContent = avgLabels[avgType].qty;
        }
      }

      const avgCmpEl = document.getElementById('avg-cmp');
      if (avgCmpEl && d.avgCmp !== undefined) {
        avgCmpEl.value = d.avgCmp;
      }

      if (Array.isArray(d.avgRows) && d.avgRows.length > 0) {
        const rowsContainer = document.getElementById('avg-rows');
        if (rowsContainer) rowsContainer.innerHTML = '';
        avgRowCount = 0;
        d.avgRows.forEach(r => {
          addAvgRow(r.qty ?? '', r.price ?? '');
        });
      } else {
        // Fallback default rows if array was empty
        addAvgRow(15, 130);
        addAvgRow(20, 110);
      }

      // 6. Active Tab
      if (d.activeTab && document.getElementById('tab-' + d.activeTab)) {
        switchTab(d.activeTab);
      }
    } else {
      // First visit: add default Stock Average rows
      addAvgRow(15, 130);
      addAvgRow(20, 110);
    }
  } catch(e) {
    console.error('Error restoring preferences:', e);
  } finally {
    _isRestoring = false;
  }
}

// Restore saved inputs and run calculations
restorePreferences();
ce();
cs();
cf();
cr();
cl();
cmp();
cmpLoan();
calcAvg();
if (typeof updateTaxBenefits === 'function') updateTaxBenefits();
try {
  const _urlParams = new URLSearchParams(window.location.search);
  const _initialTab = _urlParams.get('tab');
  if (_initialTab) switchTab(_initialTab);
} catch(e) {}

// Initialize slider fills & tooltips (run after DOM + calcs are ready)
initAllSliders();
initFloatingPill();
initSwipeGestures();
initChartScrubbing();

// Re-run fills and charts whenever window resizes
window.addEventListener('resize', () => {
  document.querySelectorAll('input[type=range]').forEach(sl => updateSliderFill(sl));
  if (window._lastYearlyAmortData) drawAmortizationChart(window._lastYearlyAmortData);
  if (window._lastSipChartData) drawSipChart(window._lastSipChartData);
});

// Auto-save listeners: whenever ANY input or select changes, save state immediately (debounced)
document.addEventListener('input', (e) => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) {
    savePreferences();
  }
});
document.addEventListener('change', (e) => {
  if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) {
    savePreferences();
  }
});
window.addEventListener('beforeunload', () => {
  savePreferencesNow();
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    savePreferencesNow();
  }
});

// ─── SERVICE WORKER REGISTRATION & AUTO-UPDATE ───
let newWorkerWaiting = null;

function showUpdateBanner(worker) {
  newWorkerWaiting = worker;
  const banner = document.getElementById('update-banner');
  if (banner) banner.style.display = 'block';
}

function applyUpdate() {
  if (newWorkerWaiting) {
    newWorkerWaiting.postMessage({ action: 'skipWaiting' });
  } else {
    window.location.reload();
  }
}

function forceCheckUpdate() {
  showToast('Checking for updates...');
  const refreshBtn = document.getElementById('refresh-btn');
  if (refreshBtn) {
    const svg = refreshBtn.querySelector('svg');
    if (svg) {
      svg.style.transition = 'transform 0.6s ease';
      svg.style.transform = 'rotate(360deg)';
      setTimeout(() => { svg.style.transform = 'none'; svg.style.transition = ''; }, 700);
    }
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistration().then(reg => {
      if (reg) {
        reg.update().then(() => {
          setTimeout(() => {
            if (!newWorkerWaiting) showToast('You are on the latest version!');
            if (refreshBtn) refreshBtn.style.transform = 'none';
          }, 800);
        }).catch(() => {
          window.location.reload();
        });
      } else {
        window.location.reload();
      }
    });
  } else {
    window.location.reload();
  }
}

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Cache bust query string ensures Safari always fetches updated sw script
    navigator.serviceWorker.register('./sw.js?v=18', { scope: './' })
      .then(reg => {
        // Check for updates on startup
        reg.update();

        // Check for updates every time user re-opens the app from background on iOS
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            reg.update();
          }
        });

        // If a worker is already waiting, prompt immediately
        if (reg.waiting) {
          showUpdateBanner(reg.waiting);
        }

        // Detect new worker being installed
        reg.addEventListener('updatefound', () => {
          const installingWorker = reg.installing;
          if (installingWorker) {
            installingWorker.addEventListener('statechange', () => {
              if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
                showUpdateBanner(installingWorker);
              }
            });
          }
        });
      })
      .catch(err => {
        console.log('SW registration error:', err);
      });

    // Auto-reload when new service worker takes control
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!refreshing) {
        refreshing = true;
        window.location.reload();
      }
    });
  });
}

// ─── EXPANDABLE AMORTIZATION YEAR ROWS ───
function toggleYearAmortization(y) {
  const row = document.getElementById('yrow-' + y);
  if (!row) return;
  const isExpanded = row.classList.toggle('expanded');
  row.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
  const monthRows = document.querySelectorAll('.ymonths-group-' + y);
  monthRows.forEach(r => {
    r.style.display = isExpanded ? '' : 'none';
  });
}

// ─── HOME LOAN TAX BENEFIT ENGINE (SEC 24B & 80C) ───
function setTaxSlab(slab, el) {
  currentTaxSlab = slab;
  document.querySelectorAll('.tax-slab-chip').forEach(c => c.classList.remove('active'));
  if (el) el.classList.add('active');
  updateTaxBenefits();
  savePreferences();
}

function updateTaxBenefits() {
  const P = document.getElementById('ep-i') ? +document.getElementById('ep-i').value : +document.getElementById('ep-s').value;
  const annualRate = document.getElementById('er-i') ? +document.getElementById('er-i').value : +document.getElementById('er-s').value;
  const yr = document.getElementById('eyr-i') ? +document.getElementById('eyr-i').value : +document.getElementById('eyr-s').value;
  const mo = document.getElementById('emo-i') ? +document.getElementById('emo-i').value : +document.getElementById('emo-s').value;
  const n = yr * 12 + mo;
  const r = annualRate / 100 / 12;

  const taxWrap = document.getElementById('home-tax-wrap') || document.getElementById('home-tax-card');
  if (!taxWrap) return;

  if ((typeof currentLoanType !== 'undefined' && currentLoanType !== 'home') || currentCurrency.code !== 'INR') {
    taxWrap.style.display = 'none';
    return;
  }
  if (isNaN(P) || P < 100 || isNaN(n) || n <= 0 || isNaN(r) || r <= 0) {
    taxWrap.style.display = 'none';
    return;
  }
  taxWrap.style.display = 'block';

  // Calculate Year 1 Interest and Principal
  const pow = Math.pow(1 + r, n);
  const emi = P * r * pow / (pow - 1);
  let bal = P;
  let yr1Int = 0;
  let yr1Prin = 0;

  for (let m = 0; m < Math.min(12, n); m++) {
    const ip = bal * r;
    const pp = emi - ip;
    yr1Int += ip;
    yr1Prin += pp;
    bal -= pp;
  }

  // Section 24b: Capped at 2 Lakhs
  const sec24Deduction = Math.min(yr1Int, 200000);

  // Section 80C: Capped at 1.5 Lakhs
  const sec80cDeduction = Math.min(yr1Prin, 150000);

  // Total tax deduction and savings with 4% cess
  const totalDeduction = sec24Deduction + sec80cDeduction;
  const taxSaved = totalDeduction * (currentTaxSlab / 100) * 1.04;

  const el24 = document.getElementById('tax-sec24-val');
  const el80c = document.getElementById('tax-sec80c-val');
  const elTotal = document.getElementById('tax-total-savings');

  if (el24) el24.textContent = fmt(sec24Deduction);
  if (el80c) el80c.textContent = fmt(sec80cDeduction);
  if (elTotal) elTotal.textContent = fmt(taxSaved) + '/yr';
}

// ─── DONUT CHART INTERACTIVE TOOLTIP ENGINE ───
let _donutTooltipsBound = false;
function initDonutTooltips() {
  if (_donutTooltipsBound) return;
  _donutTooltipsBound = true;
  let tip = document.getElementById('donut-tooltip');
  if (!tip) {
    tip = document.createElement('div');
    tip.id = 'donut-tooltip';
    tip.className = 'donut-tooltip';
    document.body.appendChild(tip);
  }

  const arcConfigs = [
    { id: 'ep-arc', name: 'Principal Amount', color: 'var(--green)', valFn: () => document.getElementById('e-p')?.textContent },
    { id: 'ei-arc', name: 'Total Interest', color: 'var(--red)', valFn: () => document.getElementById('e-int')?.textContent },
    { id: 'si-arc', name: 'Invested Amount', color: 'var(--green)', valFn: () => document.getElementById('s-inv')?.textContent },
    { id: 'sr-arc', name: 'Est. Returns', color: 'var(--blue)', valFn: () => document.getElementById('s-ret')?.textContent },
    { id: 'fp-arc', name: 'Principal Amount', color: 'var(--green)', valFn: () => document.getElementById('f-p')?.textContent },
    { id: 'fi-arc', name: 'Interest Earned', color: 'var(--blue)', valFn: () => document.getElementById('f-int')?.textContent },
    { id: 'ri-arc', name: 'Total Deposited', color: 'var(--green)', valFn: () => document.getElementById('r-inv')?.textContent },
    { id: 'rr-arc', name: 'Interest Earned', color: 'var(--amber)', valFn: () => document.getElementById('r-int')?.textContent },
    { id: 'lp-arc', name: 'Initial Investment', color: 'var(--green)', valFn: () => document.getElementById('l-p')?.textContent },
    { id: 'lg-arc', name: 'Total Wealth Gain', color: 'var(--blue)', valFn: () => document.getElementById('l-g')?.textContent }
  ];

  arcConfigs.forEach(cfg => {
    const el = document.getElementById(cfg.id);
    if (!el) return;
    el.style.cursor = 'pointer';

    const showTip = (e) => {
      const val = cfg.valFn ? cfg.valFn() : '';
      tip.innerHTML = `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${cfg.color};margin-right:6px"></span>${cfg.name}: <b>${val}</b>`;
      tip.classList.add('visible');
      moveTip(e);
    };

    const moveTip = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      tip.style.left = clientX + 'px';
      tip.style.top = clientY + 'px';
    };

    const hideTip = () => {
      tip.classList.remove('visible');
    };

    el.addEventListener('mouseenter', showTip);
    el.addEventListener('mousemove', moveTip);
    el.addEventListener('mouseleave', hideTip);
    el.addEventListener('touchstart', (e) => { showTip(e); }, {passive:true});
    el.addEventListener('touchend', hideTip);
  });
}

// ─── CENTRALIZED DECLARATIVE EVENT DISPATCHER ───
function handleAction(action, val, target, el, e) {
  switch (action) {
    case 'toggle-theme':
      toggleTheme();
      break;
    case 'refresh':
      forceCheckUpdate();
      break;
    case 'apply-update':
      applyUpdate();
      break;
    case 'open-export-modal':
      openExportModal(val);
      break;
    case 'close-export-modal':
      closeExportModal();
      break;
    case 'do-export-csv':
      doExportCSV();
      break;
    case 'share-calc':
      shareCurrentCalc();
      break;
    case 'install-guide':
      showInstallGuide();
      break;
    case 'close-install-guide':
      closeInstallGuide();
      break;
    case 'copy-summary':
      copySummaryText();
      break;
    case 'copy-table':
      copyTableToClipboard();
      break;
    case 'trigger-print':
      triggerPrint(val);
      break;
    case 'share-image':
      shareAsImage(val);
      break;
    case 'scroll-emi-results':
      scrollToEmiResults();
      break;
    case 'toggle-accordion':
      toggleAccordion(target || val);
      break;
    case 'set-emi-mode':
      setEmiMode(val, el);
      break;
    case 'set-export-emi-mode':
      setExportEmiMode(val);
      break;
    case 'set-loan-preset':
      setLoan(val, el);
      break;
    case 'set-loan-amount':
      setLoanAmount(parseFloat(val));
      break;
    case 'set-loan-rate':
      setLoanRate(parseFloat(val));
      break;
    case 'set-loan-tenure':
      setLoanTenure(parseFloat(val));
      break;
    case 'set-sip-monthly':
      setSipMonthly(parseFloat(val));
      break;
    case 'set-sip-rate':
      setSipRate(parseFloat(val));
      break;
    case 'set-sip-tenure':
      setSipTenure(parseFloat(val));
      break;
    case 'set-fdc':
      setFDC(parseInt(val, 10), el);
      break;
    case 'set-tax-slab':
      setTaxSlab(parseInt(val, 10), el);
      break;
    case 'set-avg-type':
      setAvgType(val, el);
      break;
    case 'add-avg-row':
      addAvgRow();
      break;
    case 'remove-avg-row':
      removeAvgRow(parseInt(val, 10));
      break;
    case 'switch-invest-sub':
      switchInvestSub(val, el);
      break;
    case 'toggle-year':
      toggleYearAmortization(parseInt(val, 10));
      break;
    case 'toggle-currency-menu':
      toggleCurrencyMenu();
      break;
    case 'set-currency':
      setCurrency(val);
      break;
    case 'switch-loans-sub':
      switchLoansSub(val, el);
      break;
    case 'set-bt-principal':
      setBtPrincipal(parseFloat(val));
      break;
    case 'set-bt-fee-type':
      setBtFeeType(val, el);
      break;
    case 'set-tu-orig-principal':
      setTuOrigPrincipal(parseFloat(val));
      break;
    case 'set-tu-amt':
      setTuAmt(parseFloat(val));
      break;
    case 'set-tu-elapsed-unit':
      setTuElapsedUnit(val);
      break;
    case 'select-tu-scenario':
      selectTuScenario(val);
      break;
  }
}

function runCalculatorByName(name) {
  switch (name) {
    case 'emi':
    case 'ce':
      calculateEMI();
      break;
    case 'sip':
    case 'cs':
      calculateSIP();
      break;
    case 'fd':
    case 'cf':
      calculateFD();
      break;
    case 'rd':
    case 'cr':
      calculateRD();
      break;
    case 'lumpsum':
    case 'cl':
      calculateLumpsum();
      break;
    case 'cmp':
      compareInvestments();
      break;
    case 'cmpLoan':
      compareLoanProducts();
      break;
    case 'avg':
      calcAvg();
      break;
    case 'afford':
      updateAffordability();
      break;
    case 'refinance':
    case 'bt':
      calcBalanceTransfer();
      break;
    case 'topup':
    case 'tu':
      calcTopUp();
      break;
  }
}

// ─── PULL TO REFRESH (iOS PWA Standalone & Mobile Gesture) ───
function initPullToRefresh() {
  const ptr = document.getElementById('ptr-indicator');
  if (!ptr || ptr.dataset.ptrBound === '1') return;
  ptr.dataset.ptrBound = '1';
  const ptrText = ptr.querySelector('.ptr-text');
  let startY = 0;
  let currentY = 0;
  let isPulling = false;
  const THRESHOLD = 75;

  window.addEventListener('touchstart', (e) => {
    if (window.scrollY <= 3) {
      startY = e.touches[0].pageY;
      currentY = startY;
      isPulling = true;
    } else {
      isPulling = false;
    }
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (!isPulling) return;
    currentY = e.touches[0].pageY;
    const diff = currentY - startY;
    if (diff > 10 && window.scrollY <= 3) {
      const pullDist = Math.min(diff * 0.45, THRESHOLD + 25);
      ptr.style.transform = `translateX(-50%) translateY(${pullDist}px)`;
      ptr.style.opacity = Math.min(pullDist / THRESHOLD, 1);
      if (pullDist >= THRESHOLD) {
        ptr.classList.add('ready');
        if (ptrText) ptrText.textContent = 'Release to refresh';
      } else {
        ptr.classList.remove('ready');
        if (ptrText) ptrText.textContent = 'Pull to refresh';
      }
    }
  }, { passive: true });

  window.addEventListener('touchend', () => {
    if (!isPulling) return;
    isPulling = false;
    const diff = currentY - startY;
    const pullDist = Math.min(diff * 0.45, THRESHOLD + 25);
    if (pullDist >= THRESHOLD) {
      if (ptrText) ptrText.textContent = 'Checking for updates...';
      ptr.classList.remove('ready');
      ptr.classList.add('refreshing');
      ptr.style.transform = 'translateX(-50%) translateY(55px)';
      triggerHaptic('medium');
      setTimeout(() => {
        forceCheckUpdate();
        setTimeout(() => {
          ptr.style.transform = '';
          ptr.style.opacity = '';
          ptr.classList.remove('ready', 'refreshing');
          if (ptrText) ptrText.textContent = 'Pull to refresh';
        }, 1200);
      }, 300);
    } else {
      ptr.style.transform = '';
      ptr.style.opacity = '';
      ptr.classList.remove('ready', 'refreshing');
      if (ptrText) ptrText.textContent = 'Pull to refresh';
    }
    startY = 0;
    currentY = 0;
  });
}

let _appListenersInitialized = false;
function initAppEventListeners() {
  if (_appListenersInitialized) return;
  _appListenersInitialized = true;

  // Global keyboard activation for accessible role="button" elements
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      const btn = e.target.closest('[data-action][role="button"]');
      if (btn) {
        e.preventDefault();
        handleAction(btn.dataset.action, btn.dataset.val, btn.dataset.target, btn, e);
      }
    }
  });
  // Global click delegation
  document.addEventListener('click', (e) => {
    const currMenu = document.getElementById('currency-menu');
    if (currMenu && currMenu.classList.contains('show') && !e.target.closest('#currency-toggle-btn') && !e.target.closest('#currency-menu')) {
      currMenu.classList.remove('show');
      const toggleBtn = document.getElementById('currency-toggle-btn');
      if (toggleBtn) toggleBtn.setAttribute('aria-expanded', 'false');
    }

    const actionEl = e.target.closest('[data-action]');
    if (actionEl) {
      const action = actionEl.dataset.action;
      const val = actionEl.dataset.val;
      const target = actionEl.dataset.target;
      handleAction(action, val, target, actionEl, e);
      return;
    }

    // Modal background click to close
    if (e.target.classList.contains('modal-overlay')) {
      if (e.target.id === 'exportModal' || e.target.id === 'export-modal') closeExportModal();
      if (e.target.id === 'installModal' || e.target.id === 'installGuideModal') closeInstallGuide();
    }
  });

  // Global input & change delegation for paired sliders and number inputs
  document.addEventListener('input', (e) => {
    const el = e.target;
    // Input syncing to slider
    if (el.dataset.sync) {
      const sId = el.dataset.sync;
      const mn = el.dataset.min ? parseFloat(el.dataset.min) : undefined;
      const mx = el.dataset.max ? parseFloat(el.dataset.max) : undefined;
      syncSliderToInput(el.id, sId, mn, mx);
      if (el.dataset.calc) runCalculatorByName(el.dataset.calc);
      updateAllAmountInWords();
      return;
    }
    // Slider syncing to input
    if (el.dataset.syncInput) {
      const iId = el.dataset.syncInput;
      syncInputToSlider(el.id, iId);
      if (el.dataset.calc) runCalculatorByName(el.dataset.calc);
      updateAllAmountInWords();
      return;
    }
    // Direct calculation triggering on input
    if (el.dataset.calc) {
      runCalculatorByName(el.dataset.calc);
      updateAllAmountInWords();
      return;
    }
    updateAllAmountInWords();
  });

  // Clamp input values on blur/change
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.sync && (el.dataset.min || el.dataset.max)) {
      const mn = el.dataset.min ? parseFloat(el.dataset.min) : 0;
      const mx = el.dataset.max ? parseFloat(el.dataset.max) : Infinity;
      clampInputValue(el.id, mn, mx);
      syncSliderToInput(el.id, el.dataset.sync, mn, mx);
      if (el.dataset.calc) runCalculatorByName(el.dataset.calc);
      updateAllAmountInWords();
    }
  });

  initPullToRefresh();
}

// ─── SELF-DOCUMENTING FUNCTION ALIASES ───
window.calculateEMI = calculateEMI;
window.calculateSIP = calculateSIP;
window.calculateFD = calculateFD;
window.calculateRD = calculateRD;
window.calculateLumpsum = calculateLumpsum;
window.compareInvestments = compareInvestments;
window.compareLoans = compareLoanProducts;
window.calcBalanceTransfer = calcBalanceTransfer;
window.calcTopUp = calcTopUp;
window.setTuElapsedUnit = setTuElapsedUnit;
window.setTuOrigPrincipal = setTuOrigPrincipal;
window.setTuAmt = setTuAmt;
window.switchLoansSub = switchLoansSub;
window.setCurrency = setCurrency;
window.toggleCurrencyMenu = toggleCurrencyMenu;
window.syncSliderToInput = syncSliderToInput;
window.syncInputToSlider = syncInputToSlider;
window.toggleYearAmortization = toggleYearAmortization;
window.setTaxSlab = setTaxSlab;
window.updateTaxBenefits = updateTaxBenefits;
window.shareAsImage = shareAsImage;
window.scrollToEmiResults = scrollToEmiResults;
window.updateAffordability = updateAffordability;
window.ce = calculateEMI;
window.cs = calculateSIP;
window.cf = calculateFD;
window.cr = calculateRD;
window.cl = calculateLumpsum;
window.cmp = compareInvestments;
window.cmpLoan = compareLoanProducts;
window.s2i = syncSliderToInput;
window.i2s = syncInputToSlider;
window.fmtC = fmtC;

// Attach listeners, tooltips and initial chart redraw on DOM ready
function bootstrapAppUI() {
  initAppEventListeners();
  updateCurrencyUI();
  updateAllAmountInWords();
  updateAllSliderFills();
  syncActivePresetChips();
  calcBalanceTransfer();
  calcTopUp();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapAppUI);
} else {
  bootstrapAppUI();
}

window.addEventListener('load', () => {
  setTimeout(() => {
    initDonutTooltips();
    updateTaxBenefits();
    updateCurrencyUI();
    updateAllAmountInWords();
    updateAllSliderFills();
    initChartScrubbing();
    if (window._lastYearlyAmortData) drawAmortizationChart(window._lastYearlyAmortData);
    if (window._lastSipChartData) drawSipChart(window._lastSipChartData);
  }, 150);
});
