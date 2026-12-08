/* مسیر آرامش – ماژول یکتای آیه‌یار
   پیشنهاد آیه بر اساس نیاز روحی/فرهنگی کاربر با پایگاه دانش curated
   (بدون تولید متن جعلی قرآنی – مناسب جشنواره سلامت و فروش) */
(() => {
  const THEMES = [
    {
      id: 'calm',
      title: 'آرامش دل',
      desc: 'وقتی مضطرب یا نگران هستید',
      icon: '🌿',
      keywords: ['آرامش', 'اضطراب', 'نگرانی', 'دل‌شوره', 'استرس', 'آرام'],
      ayahs: [
        { s: 13, a: 28, t: 'أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ', f: 'آگاه باشید که با یاد خدا دل‌ها آرام می‌گیرد.' },
        { s: 94, a: 5, t: 'فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا', f: 'پس بی‌تردید با دشواری آسانی است.' },
        { s: 2, a: 286, t: 'لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا', f: 'خداوند هیچ‌کس را جز به اندازه توانش تکلیف نمی‌کند.' },
      ],
    },
    {
      id: 'patience',
      title: 'صبر و پایداری',
      desc: 'برای لحظه‌های سخت و انتظار',
      icon: '🕊️',
      keywords: ['صبر', 'سختی', 'تحمل', 'پایداری', 'مشکل'],
      ayahs: [
        { s: 2, a: 153, t: 'يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱسْتَعِينُوا۟ بِٱلصَّبْرِ وَٱلصَّلَوٰةِ', f: 'ای کسانی که ایمان آورده‌اید، از صبر و نماز یاری جویید.' },
        { s: 39, a: 10, t: 'إِنَّمَا يُوَفَّى ٱلصَّٰبِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍۢ', f: 'همانا شکیبایان پاداش خود را بی‌حساب خواهند گرفت.' },
        { s: 16, a: 127, t: 'وَٱصْبِرْ وَمَا صَبْرُكَ إِلَّا بِٱللَّهِ', f: 'و صبر کن و صبر تو جز به توفیق خدا نیست.' },
      ],
    },
    {
      id: 'hope',
      title: 'امید و گشایش',
      desc: 'وقتی احساس بن‌بست می‌کنید',
      icon: '🌅',
      keywords: ['امید', 'گشایش', 'آینده', 'ناامیدی', 'فرج'],
      ayahs: [
        { s: 12, a: 87, t: 'وَلَا تَا۟يْـَٔسُوا۟ مِن رَّوْحِ ٱللَّهِ', f: 'و از رحمت خدا نومید نشوید.' },
        { s: 65, a: 7, t: 'سَيَجْعَلُ ٱللَّهُ بَعْدَ عُسْرٍۢ يُسْرًا', f: 'به‌زودی خدا پس از سختی آسانی فراهم می‌کند.' },
        { s: 94, a: 6, t: 'إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا', f: 'همانا با دشواری آسانی است.' },
      ],
    },
    {
      id: 'family',
      title: 'خانواده و محبت',
      desc: 'برای آرامش خانه و روابط',
      icon: '🏠',
      keywords: ['خانواده', 'همسر', 'فرزند', 'محبت', 'خانه'],
      ayahs: [
        { s: 30, a: 21, t: 'وَمِنْ ءَايَٰتِهِۦٓ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَٰجًۭا لِّتَسْكُنُوٓا۟ إِلَيْهَا', f: 'و از نشانه‌های او این است که برای شما از جنس خودتان همسرانی آفرید تا کنارشان آرام گیرید.' },
        { s: 25, a: 74, t: 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَٰجِنَا وَذُرِّيَّٰتِنَا قُرَّةَ أَعْيُنٍۢ', f: 'پروردگارا، از همسران و فرزندانمان مایه روشنی چشم ما قرار ده.' },
        { s: 17, a: 24, t: 'وَقُل رَّبِّ ٱرْحَمْهُمَا كَمَا رَبَّيَانِى صَغِيرًۭا', f: 'و بگو: پروردگارا، همان‌گونه که مرا در خردی پروردند، بر آن دو رحمت آور.' },
      ],
    },
    {
      id: 'gratitude',
      title: 'شکر و رضایت',
      desc: 'برای دیدن نعمت‌ها',
      icon: '✨',
      keywords: ['شکر', 'نعمت', 'رضایت', 'سپاس', 'قدردانی'],
      ayahs: [
        { s: 14, a: 7, t: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ', f: 'اگر سپاس گزارید، قطعاً بر شما می‌افزایم.' },
        { s: 16, a: 18, t: 'وَإِن تَعُدُّوا۟ نِعْمَةَ ٱللَّهِ لَا تُحْصُوهَا', f: 'و اگر نعمت خدا را بشمارید، نمی‌توانید آن را به شماره درآورید.' },
        { s: 2, a: 152, t: 'فَٱذْكُرُونِىٓ أَذْكُرْكُمْ وَٱشْكُرُوا۟ لِى وَلَا تَكْفُرُونِ', f: 'پس مرا یاد کنید تا شما را یاد کنم؛ و برایم سپاس گزارید و ناسپاسی نکنید.' },
      ],
    },
    {
      id: 'health',
      title: 'توکل و سلامت جان',
      desc: 'همراهی معنوی در مسیر مراقبت از خود',
      icon: '💚',
      keywords: ['سلامت', 'شفا', 'بیماری', 'توکل', 'دعا', 'بهداشت'],
      ayahs: [
        { s: 26, a: 80, t: 'وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ', f: 'و چون بیمار شوم، اوست که شفایم می‌دهد.' },
        { s: 3, a: 159, t: 'فَإِذَا عَزَمْتَ فَتَوَكَّلْ عَلَى ٱللَّهِ', f: 'و چون تصمیم گرفتی، بر خدا توکل کن.' },
        { s: 9, a: 51, t: 'قُل لَّن يُصِيبَنَآ إِلَّا مَا كَتَبَ ٱللَّهُ لَنَا', f: 'بگو: هرگز به ما جز آنچه خدا برای ما مقرر کرده نمی‌رسد.' },
      ],
    },
  ];

  // تبدیل (سوره، آیه) به شماره جهانی تقریبی از API در زمان پخش
  const ALAFASY = 'https://cdn.islamic.network/quran/audio/128/ar.alafasy';
  const API = 'https://api.alquran.cloud/v1';
  let panelBuilt = false;

  function ensurePanel() {
    if (panelBuilt || document.getElementById('ayyar-calm-root')) return;
    panelBuilt = true;

    const root = document.createElement('div');
    root.id = 'ayyar-calm-root';
    root.innerHTML = `
      <style>
        #ayyar-calm-root { font-family: Vazirmatn, Tahoma, sans-serif; }
        .ayyar-calm-fab {
          position: fixed; left: 1rem; bottom: calc(5.2rem + env(safe-area-inset-bottom,0px));
          z-index: 85; border: 0; border-radius: 999px; padding: 0.7rem 1rem;
          background: linear-gradient(135deg,#0f766e,#115e59); color: #fff9e7;
          box-shadow: 0 8px 24px #0f766e55; font: 700 0.88rem/1 Vazirmatn, Tahoma, sans-serif;
          cursor: pointer;
        }
        .ayyar-calm-overlay {
          position: fixed; inset: 0; background: #0a1f1ccc; z-index: 120;
          display: flex; align-items: flex-end; justify-content: center;
          padding: 1rem; backdrop-filter: blur(4px);
        }
        .ayyar-calm-sheet {
          width: min(32rem, 100%); max-height: 88vh; overflow: auto;
          background: #f8faf9; border-radius: 22px 22px 16px 16px;
          border: 1px solid #cce3da; box-shadow: 0 20px 50px #0005;
          padding: 1.1rem 1.15rem 1.4rem;
        }
        .ayyar-calm-sheet h2 { margin: 0 0 0.25rem; color: #102d31; font-size: 1.15rem; }
        .ayyar-calm-sheet .sub { color: #4b635c; font-size: 0.88rem; margin-bottom: 0.9rem; }
        .ayyar-calm-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.55rem; }
        @media (max-width: 420px) { .ayyar-calm-grid { grid-template-columns: 1fr; } }
        .ayyar-calm-card {
          text-align: right; border: 1px solid #d1e3dc; background: #fff;
          border-radius: 14px; padding: 0.75rem 0.8rem; cursor: pointer;
        }
        .ayyar-calm-card:hover { border-color: #0f766e; background: #ecfdf5; }
        .ayyar-calm-card strong { display: block; color: #0f4c3a; }
        .ayyar-calm-card span { font-size: 0.8rem; color: #5b736c; }
        .ayyar-calm-close {
          float: left; border: 0; background: #e8f0ed; border-radius: 999px;
          width: 2rem; height: 2rem; cursor: pointer; font-size: 1rem;
        }
        .ayyar-calm-result { margin-top: 1rem; }
        .ayyar-calm-ayah {
          background: #fff; border: 1px solid #d1e3dc; border-radius: 14px;
          padding: 0.85rem 0.95rem; margin-bottom: 0.55rem;
        }
        .ayyar-calm-ayah .ar {
          font-family: 'Scheherazade New', Amiri, serif; font-size: 1.35rem;
          line-height: 1.95; color: #102d31; direction: rtl;
        }
        .ayyar-calm-ayah .fa { color: #3f5a52; font-size: 0.92rem; margin-top: 0.35rem; }
        .ayyar-calm-ayah .meta { font-size: 0.78rem; color: #6b7f78; margin-top: 0.25rem; }
        .ayyar-calm-play {
          margin-top: 0.45rem; border: 0; border-radius: 999px; padding: 0.35rem 0.75rem;
          background: #0f766e; color: #fff; font: 600 0.8rem Vazirmatn, Tahoma, sans-serif; cursor: pointer;
        }
        .ayyar-calm-note {
          font-size: 0.8rem; color: #5b6e68; background: #eef6f2; border-radius: 12px;
          padding: 0.65rem 0.8rem; margin-top: 0.75rem; line-height: 1.7;
        }
      </style>
      <button type="button" class="ayyar-calm-fab" id="ayyar-calm-open" title="مسیر آرامش">🌿 مسیر آرامش</button>
    `;
    document.body.appendChild(root);
    document.getElementById('ayyar-calm-open').addEventListener('click', openSheet);
  }

  function openSheet() {
    const overlay = document.createElement('div');
    overlay.className = 'ayyar-calm-overlay';
    overlay.id = 'ayyar-calm-overlay';
    overlay.innerHTML = `
      <div class="ayyar-calm-sheet" role="dialog" aria-label="مسیر آرامش">
        <button type="button" class="ayyar-calm-close" id="ayyar-calm-x" aria-label="بستن">×</button>
        <h2>مسیر آرامش</h2>
        <p class="sub">نیاز الان‌تان را انتخاب کنید؛ آیات مرتبط از منابع معتبر پیشنهاد می‌شود. این بخش جایگزین درمان پزشکی نیست.</p>
        <div class="ayyar-calm-grid" id="ayyar-calm-grid"></div>
        <div class="ayyar-calm-result" id="ayyar-calm-result"></div>
        <p class="ayyar-calm-note">تمایز آیه‌یار: پیشنهاد موضوعیِ ایمن بدون تولید آیه یا ترجمه ساختگی — مناسب یادگیری، تدبر و همراهی معنوی.</p>
      </div>
    `;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
    document.getElementById('ayyar-calm-x').addEventListener('click', () => overlay.remove());

    const grid = document.getElementById('ayyar-calm-grid');
    THEMES.forEach((theme) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ayyar-calm-card';
      btn.innerHTML = `<strong>${theme.icon} ${theme.title}</strong><span>${theme.desc}</span>`;
      btn.addEventListener('click', () => showTheme(theme));
      grid.appendChild(btn);
    });
  }

  function showTheme(theme) {
    const box = document.getElementById('ayyar-calm-result');
    if (!box) return;
    box.innerHTML = `<h3 style="margin:0 0 0.5rem;color:#0f4c3a">${theme.icon} ${theme.title}</h3>`;
    theme.ayahs.forEach((item, idx) => {
      const el = document.createElement('div');
      el.className = 'ayyar-calm-ayah';
      el.innerHTML = `
        <div class="ar">${item.t}</div>
        <div class="fa">${item.f}</div>
        <div class="meta">سوره ${item.s} · آیه ${item.a}</div>
        <button type="button" class="ayyar-calm-play" data-idx="${idx}">▶ شنیدن تلاوت</button>
      `;
      box.appendChild(el);
      el.querySelector('.ayyar-calm-play').addEventListener('click', () => playAyah(item));
    });
  }

  async function playAyah(item) {
    try {
      // دریافت شماره جهانی آیه
      const res = await fetch(`${API}/surah/${item.s}`);
      const json = await res.json();
      const ayah = (json?.data?.ayahs || []).find((a) => a.numberInSurah === item.a);
      if (!ayah) {
        window.LearningAudio?.notice?.('آیه پیدا نشد.');
        return;
      }
      const audio = new Audio(`${ALAFASY}/${ayah.number}.mp3`);
      audio.play().catch(() => {
        window.LearningAudio?.notice?.('پخش صدا شروع نشد.');
      });
    } catch {
      window.LearningAudio?.notice?.('خطا در دریافت صوت.');
    }
  }

  function matchThemeFromText(text) {
    const q = (text || '').trim();
    if (!q) return null;
    let best = null;
    let score = 0;
    for (const theme of THEMES) {
      let s = 0;
      for (const kw of theme.keywords) {
        if (q.includes(kw)) s += 2;
      }
      if (s > score) { score = s; best = theme; }
    }
    return score > 0 ? best : null;
  }

  // API عمومی برای سایر بخش‌ها
  window.AyehCalmPath = { THEMES, matchThemeFromText, open: () => { ensurePanel(); openSheet(); } };

  function init() {
    ensurePanel();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
