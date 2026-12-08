/* کنترل پخش ممتد سوره برای آیه‌یار v2
   - پخش ممتد کل سوره
   - پخش از آیه انتخاب‌شده (دکمه روی هر آیه)
   - کنترل سرعت (۰٫۷۵× / ۱× / ۱٫۲۵×)
*/
(() => {
  const API = 'https://api.alquran.cloud/v1';
  const BTN_ID = 'ayyar-continuous-btn';
  const BAR_ID = 'ayyar-continuous-bar';
  const RATES = [0.75, 1, 1.25];

  let currentSurah = null; // { number, name, ayahs: number[] }
  let observer = null;
  let rateIndex = 1; // default 1×
  let fromAyahLocal = 0; // 0-based local index to start from

  function createBar() {
    if (document.getElementById(BAR_ID)) return;

    const bar = document.createElement('div');
    bar.id = BAR_ID;
    bar.innerHTML = `
      <div class="ayyar-cp-inner">
        <button type="button" id="ayyar-cp-rate" class="ayyar-cp-rate" title="تغییر سرعت">۱×</button>
        <button type="button" id="${BTN_ID}" class="ayyar-cp-btn" title="پخش ممتد سوره">
          <span class="ayyar-cp-icon" aria-hidden="true">▶</span>
          <span class="ayyar-cp-label">پخش ممتد</span>
        </button>
        <button type="button" id="ayyar-cp-stop" class="ayyar-cp-stop" hidden title="توقف">■</button>
        <span id="ayyar-cp-status" class="ayyar-cp-status" hidden></span>
      </div>
    `;
    document.body.appendChild(bar);

    const style = document.createElement('style');
    style.textContent = `
      #${BAR_ID} {
        position: fixed;
        left: 0; right: 0;
        bottom: calc(1.05rem + env(safe-area-inset-bottom, 0px));
        z-index: 90;
        display: flex;
        justify-content: center;
        pointer-events: none;
        padding: 0 0.75rem;
      }
      #${BAR_ID} .ayyar-cp-inner {
        pointer-events: auto;
        display: flex;
        align-items: center;
        gap: 0.45rem;
        background: #102d31;
        color: #fff9e7;
        border: 1px solid #edca82;
        border-radius: 999px;
        padding: 0.4rem 0.5rem 0.4rem 0.55rem;
        box-shadow: 0 10px 28px #0004;
        font: 600 0.88rem/1.4 Vazirmatn, Tahoma, sans-serif;
        max-width: 98vw;
      }
      #${BAR_ID} .ayyar-cp-btn {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        background: #edca82;
        color: #182e2c;
        border: 0;
        border-radius: 999px;
        padding: 0.42rem 0.9rem;
        cursor: pointer;
        font: inherit;
        white-space: nowrap;
      }
      #${BAR_ID} .ayyar-cp-btn:active { transform: scale(0.98); }
      #${BAR_ID} .ayyar-cp-btn.is-playing {
        background: #2a6b5a;
        color: #fff9e7;
      }
      #${BAR_ID} .ayyar-cp-stop {
        background: transparent;
        color: #ffd7a8;
        border: 1px solid #edca8277;
        border-radius: 999px;
        padding: 0.38rem 0.7rem;
        cursor: pointer;
        font: inherit;
      }
      #${BAR_ID} .ayyar-cp-rate {
        background: #1a3d40;
        color: #edca82;
        border: 1px solid #edca8255;
        border-radius: 999px;
        min-width: 2.6rem;
        padding: 0.38rem 0.55rem;
        cursor: pointer;
        font: inherit;
      }
      #${BAR_ID} .ayyar-cp-status {
        font-size: 0.8rem;
        opacity: 0.92;
        padding-inline: 0.3rem;
        white-space: nowrap;
      }
      /* دکمه «از اینجا» روی کارت آیه */
      .ayyar-from-here {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        margin-inline-start: 0.35rem;
        padding: 0.2rem 0.55rem;
        border-radius: 999px;
        border: 1px solid #0d948855;
        background: #ecfdf5;
        color: #065f46;
        font: 600 0.72rem/1.3 Vazirmatn, Tahoma, sans-serif;
        cursor: pointer;
        vertical-align: middle;
      }
      .ayyar-from-here:hover { background: #d1fae5; }
      .ayyar-ayah-playing {
        outline: 2px solid #edca82 !important;
        outline-offset: 3px;
        transition: outline 0.2s ease;
      }
      @media (max-width: 480px) {
        #${BAR_ID} .ayyar-cp-label { max-width: 5.5rem; overflow: hidden; text-overflow: ellipsis; }
      }
    `;
    document.head.appendChild(style);

    document.getElementById(BTN_ID).addEventListener('click', () => onPlayClick(fromAyahLocal));
    document.getElementById('ayyar-cp-stop').addEventListener('click', () => {
      window.LearningAudio?.stopContinuous?.();
      updateUI(false);
      clearHighlights();
    });
    document.getElementById('ayyar-cp-rate').addEventListener('click', cycleRate);

    document.addEventListener('ayyar:continuous-ayah', (e) => {
      const st = document.getElementById('ayyar-cp-status');
      if (!st) return;
      const { index, total } = e.detail || {};
      st.hidden = false;
      st.textContent = `${index + 1} / ${total}`;
      highlightAyah(index);
    });
    document.addEventListener('ayyar:continuous-end', () => {
      updateUI(false);
      clearHighlights();
      fromAyahLocal = 0;
    });
    document.addEventListener('ayyar:continuous-stop', () => {
      updateUI(false);
      clearHighlights();
    });
  }

  function cycleRate() {
    rateIndex = (rateIndex + 1) % RATES.length;
    const rate = RATES[rateIndex];
    const label = rate === 1 ? '۱×' : rate === 0.75 ? '۰٫۷۵×' : '۱٫۲۵×';
    const btn = document.getElementById('ayyar-cp-rate');
    if (btn) btn.textContent = label;

    const LA = window.LearningAudio;
    if (LA?.setContinuousRate) {
      LA.setContinuousRate(rate);
    }
    LA?.notice?.(`سرعت: ${label}`);
  }

  function updateUI(playing, startLabel) {
    const btn = document.getElementById(BTN_ID);
    const stop = document.getElementById('ayyar-cp-stop');
    const st = document.getElementById('ayyar-cp-status');
    if (!btn) return;
    btn.classList.toggle('is-playing', !!playing);
    btn.querySelector('.ayyar-cp-icon').textContent = playing ? '⏸' : '▶';
    const label = btn.querySelector('.ayyar-cp-label');
    if (playing) {
      label.textContent = 'در حال تلاوت…';
    } else if (startLabel) {
      label.textContent = startLabel;
    } else if (fromAyahLocal > 0) {
      label.textContent = `از آیه ${fromAyahLocal + 1}`;
    } else {
      label.textContent = 'پخش ممتد';
    }
    if (stop) stop.hidden = !playing;
    if (st && !playing) st.hidden = true;
  }

  function toEnglishDigits(str) {
    return String(str).replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  }

  async function resolveSurahAyahs() {
    if (currentSurah?.ayahs?.length) return currentSurah;

    const nameEl = Array.from(document.querySelectorAll('h1,h2,h3,div,span,button,p')).find((el) => {
      const t = (el.textContent || '').trim();
      return t.startsWith('سُورَةُ') && t.length < 45 && el.children.length <= 3;
    });
    const arabicName = nameEl ? nameEl.textContent.trim() : null;

    // تعداد آیات روی صفحه
    const localNums = Array.from(document.querySelectorAll('span, div, button'))
      .map((el) => toEnglishDigits((el.textContent || '').trim()))
      .filter((t) => /^[0-9]{1,3}$/.test(t))
      .map(Number)
      .filter((n) => n >= 1 && n <= 286);
    const maxLocal = localNums.length ? Math.max(...localNums) : 0;

    try {
      const res = await fetch(`${API}/surah`);
      const json = await res.json();
      const list = json?.data || [];
      let surah = null;

      if (arabicName) {
        const short = arabicName.replace(/^سُورَةُ\s*/, '').trim();
        surah = list.find((s) => s.name.includes(short) || short.includes(s.name.replace(/^سُورَةُ\s*/, '')));
      }
      if (!surah && maxLocal) {
        // اولویت با سورههایی که تعداد آیه دقیقاً برابر است
        const matches = list.filter((s) => s.numberOfAyahs === maxLocal);
        surah = matches.length === 1 ? matches[0] : matches[0];
      }
      if (!surah) surah = list.find((s) => s.number === 1);

      const detail = await fetch(`${API}/surah/${surah.number}`);
      const detailJson = await detail.json();
      const ayahs = (detailJson?.data?.ayahs || []).map((a) => a.number);

      currentSurah = {
        number: surah.number,
        name: surah.name,
        ayahs,
        count: ayahs.length,
      };
      return currentSurah;
    } catch (err) {
      console.warn('[continuous-play] API error', err);
      return null;
    }
  }

  function clearHighlights() {
    document.querySelectorAll('.ayyar-ayah-playing').forEach((el) => {
      el.classList.remove('ayyar-ayah-playing');
    });
  }

  function findAyahCard(localIndex1Based) {
    const target = String(localIndex1Based);
    const targetFa = target.replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);

    const badges = Array.from(document.querySelectorAll('span, div, button')).filter((el) => {
      const t = (el.textContent || '').trim();
      return t === target || t === targetFa;
    });

    for (const badge of badges) {
      // کارت آیه معمولاً والد rounded بزرگ است
      let node = badge;
      for (let i = 0; i < 6 && node; i++) {
        node = node.parentElement;
        if (!node) break;
        const cls = node.className?.toString() || '';
        if (cls.includes('rounded') && (cls.includes('border') || cls.includes('shadow') || node.querySelector('button'))) {
          // ترجیح کارتهایی که متن عربی دارند
          if (/[\u0600-\u06FF]{3,}/.test(node.textContent || '')) return node;
        }
      }
    }
    return badges[0]?.closest('[class*="rounded"]') || null;
  }

  function highlightAyah(index0) {
    clearHighlights();
    const card = findAyahCard(index0 + 1);
    if (card) {
      card.classList.add('ayyar-ayah-playing');
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  /** دکمه‌های «از اینجا» را کنار شماره آیه یا دکمه پخش هر آیه می‌چسباند */
  function injectFromHereButtons() {
    if (!isQiraatPage()) return;

    // پیدا کردن badgeهای شماره آیه ۱..N
    const badges = Array.from(document.querySelectorAll('span, div')).filter((el) => {
      const t = toEnglishDigits((el.textContent || '').trim());
      if (!/^[0-9]{1,3}$/.test(t)) return false;
      const n = Number(t);
      return n >= 1 && n <= 286 && el.children.length === 0;
    });

    const seen = new Set();
    for (const badge of badges) {
      const local = Number(toEnglishDigits(badge.textContent.trim()));
      if (seen.has(local)) continue;
      // فقط badgeهایی که داخل کارت آیه هستند
      const card = badge.closest('[class*="rounded"]');
      if (!card || !/[\u0600-\u06FF]{8,}/.test(card.textContent || '')) continue;
      seen.add(local);

      if (card.querySelector('.ayyar-from-here')) continue;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ayyar-from-here';
      btn.title = `پخش ممتد از آیه ${local}`;
      btn.textContent = 'از اینجا';
      btn.addEventListener('click', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        fromAyahLocal = local - 1;
        updateUI(false);
        onPlayClick(fromAyahLocal);
      });

      // کنار badge شماره قرار بده
      badge.parentElement?.insertBefore(btn, badge.nextSibling);
    }
  }

  async function onPlayClick(startIndex0 = 0) {
    const LA = window.LearningAudio;
    if (!LA?.playContinuous) {
      alert('موتور صدا هنوز آماده نیست. صفحه را رفرش کنید.');
      return;
    }

    if (LA.isContinuousPlaying?.()) {
      LA.stopContinuous();
      updateUI(false);
      clearHighlights();
      return;
    }

    updateUI(true);
    const info = await resolveSurahAyahs();
    if (!info?.ayahs?.length) {
      LA.notice?.('نتوانستیم آیات این سوره را پیدا کنیم.');
      updateUI(false);
      return;
    }

    const start = Math.max(0, Math.min(startIndex0, info.ayahs.length - 1));
    fromAyahLocal = start;
    const rate = RATES[rateIndex];
    const startMsg = start > 0
      ? `شروع از آیه ${start + 1} — ${info.name}`
      : `شروع تلاوت ممتد ${info.name}`;
    LA.notice?.(startMsg);

    await LA.playContinuous(info.ayahs, {
      startIndex: start,
      rate,
    });
  }

  function isQiraatPage() {
    const hasSyllable = !!document.querySelector('button[class*="hover:bg-sky"], button.rounded-lg');
    const hasArabicBlock = Array.from(document.querySelectorAll('div, section')).some((el) => {
      const t = el.textContent || '';
      return /[\u0600-\u06FF]{20,}/.test(t) && /آیه|سوره|تلفظ/.test(t);
    });
    return hasSyllable || hasArabicBlock;
  }

  function refreshVisibility() {
    createBar();
    const bar = document.getElementById(BAR_ID);
    if (!bar) return;
    const show = isQiraatPage();
    bar.style.display = show ? 'flex' : 'none';
    if (show) {
      // ریست کش سوره وقتی صفحه عوض شود
      currentSurah = null;
      injectFromHereButtons();
    }
  }

  function startObserver() {
    if (observer) return;
    let t;
    observer = new MutationObserver(() => {
      clearTimeout(t);
      t = setTimeout(() => {
        refreshVisibility();
      }, 400);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  function init() {
    createBar();
    refreshVisibility();
    startObserver();
    setTimeout(refreshVisibility, 700);
    setTimeout(refreshVisibility, 1800);
    setTimeout(injectFromHereButtons, 2200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
