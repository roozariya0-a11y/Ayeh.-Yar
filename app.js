/* موتور صدای آموزشی آیه‌یار (نسخه بهبودیافته v2)
   - پشتیبانی بهتر از voiceschanged
   - تلاش مجدد برای لود صدای عربی
   - پخش ممتد سوره با کنترل سرعت
   برای استفاده تجاری فقط ضبط‌های مربی را اضافه کنید که حق انتشارشان را دارید. */
(() => {
  const engine = window.speechSynthesis;
  const clips = window.LEARNING_CLIPS || {};
  let active = null;
  let hideTimer = null;
  let voicesReady = false;

  // ---------- status toast ----------
  function notice(message, sticky = false) {
    let el = document.getElementById('learning-audio-status');
    if (!el) {
      el = Object.assign(document.createElement('div'), { id: 'learning-audio-status' });
      el.setAttribute('role', 'status');
      document.body.append(el);
    }
    clearTimeout(hideTimer);
    el.hidden = !message;
    el.textContent = message || '';
    if (message && !sticky) {
      hideTimer = setTimeout(() => { el.hidden = true; }, 5900);
    }
  }

  // ---------- voices (async-safe) ----------
  function getArabicVoices() {
    return (engine?.getVoices?.() || []).filter((v) => /^ar(?:[-_]|$)/i.test(v.lang));
  }

  function ensureVoices(timeoutMs = 4000) {
    return new Promise((resolve) => {
      const current = getArabicVoices();
      if (current.length) {
        voicesReady = true;
        resolve(current);
        return;
      }
      if (!engine) {
        resolve([]);
        return;
      }

      let settled = false;
      const finish = (list) => {
        if (settled) return;
        settled = true;
        voicesReady = list.length > 0;
        engine.removeEventListener?.('voiceschanged', onChange);
        resolve(list);
      };

      const onChange = () => finish(getArabicVoices());
      engine.addEventListener?.('voiceschanged', onChange);
      getArabicVoices();
      setTimeout(() => finish(getArabicVoices()), timeoutMs);
    });
  }

  if (engine) {
    ensureVoices(2500).then((list) => {
      if (list.length) {
        console.info('[LearningAudio] Arabic voices ready:', list.map((v) => v.name + ' (' + v.lang + ')'));
      } else {
        console.warn('[LearningAudio] No Arabic voice found on this device');
      }
    });
  }

  function pickVoice(list) {
    if (!list?.length) return null;
    return list.slice().sort((a, b) =>
      Number(b.localService) - Number(a.localService) ||
      Number(/^ar-SA$/i.test(b.lang)) - Number(/^ar-SA$/i.test(a.lang)) ||
      Number(/^ar-EG$/i.test(b.lang)) - Number(/^ar-EG$/i.test(a.lang))
    )[0];
  }

  // ---------- core speak (syllable / word / letter) ----------
  function stop() {
    if (active) {
      try { active.cancel(); } catch (_) {}
      active = null;
    }
    try {
      if (engine && (engine.speaking || engine.pending)) engine.cancel();
    } catch (_) {}
  }

  function speak(text, { rate = 0.8, kind = 'word', onStart } = {}) {
    stop();
    notice('');
    const clean = String(text || '').normalize('NFC').trim();
    if (!clean) return Promise.resolve(0);

    return new Promise(async (resolve) => {
      let timer;
      let cancelPlayback = () => {};
      let started = 0;
      let done = false;

      const finish = (message, ok = false) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        active = null;
        try { cancelPlayback(); } catch (_) {}
        if (message) notice(message);
        resolve(ok ? Math.max(1, performance.now() - started) : 0);
      };

      active = { cancel: () => finish() };

      const begin = () => {
        if (done || started) return;
        started = performance.now();
        try { onStart?.(); } catch (_) {}
      };

      timer = setTimeout(() => finish('صدا دیر آماده شد. یک بار دیگر امتحان کنید.'), 22000);

      const path = clips[kind]?.[clean];
      if (path) {
        const player = new Audio(path);
        cancelPlayback = () => { try { player.pause(); player.src = ''; } catch (_) {} };
        player.playbackRate = Math.min(1.35, Math.max(0.65, rate));
        player.onplaying = begin;
        player.onended = () => finish(null, !!started);
        player.onerror = () => { tryTTS(); };
        try {
          await player.play();
        } catch {
          finish('پخش صدا شروع نشد. یک بار دیگر تلاش کنید.');
        }
        return;
      }

      async function tryTTS() {
        if (!engine || !window.SpeechSynthesisUtterance) {
          finish('موتور صدای مرورگر در دسترس نیست.');
          return;
        }

        let list = getArabicVoices();
        if (!list.length) {
          notice('در حال آماده‌سازی صدای عربی…', true);
          list = await ensureVoices(3500);
        }

        const voice = pickVoice(list);
        if (!voice) {
          finish('روی این دستگاه صدای عربی نصب نیست. از تنظیمات سیستم‌عامل یا مرورگر زبان عربی (Arabic) را اضافه کنید و صفحه را رفرش کنید.');
          return;
        }

        try { engine.cancel(); } catch (_) {}
        await new Promise((r) => setTimeout(r, 40));

        const u = new SpeechSynthesisUtterance(clean);
        cancelPlayback = () => {
          try {
            if (engine.speaking || engine.pending) engine.cancel();
          } catch (_) {}
        };
        u.voice = voice;
        u.lang = voice.lang || 'ar-SA';
        u.rate = Math.min(1.15, Math.max(0.55, rate));
        u.pitch = 1;
        u.onstart = begin;
        u.onend = () => finish(null, !!started);
        u.onerror = (ev) => {
          const reason = ev?.error || 'unknown';
          if (reason === 'interrupted' || reason === 'canceled') {
            finish();
            return;
          }
          finish('پخش تلفظ انجام نشد (' + reason + '). دوباره امتحان کنید.');
        };

        try {
          engine.speak(u);
          if (!engine.speaking && !engine.pending) {
            setTimeout(() => {
              if (!started && !done) {
                try { engine.speak(u); } catch (_) {}
              }
            }, 120);
          }
        } catch {
          finish('موتور صدا در دسترس نیست.');
        }
      }

      tryTTS();
    });
  }

  // ---------- continuous surah playback (Alafasy CDN) ----------
  const ALAFASY = 'https://cdn.islamic.network/quran/audio/128/ar.alafasy';
  let continuous = {
    playing: false,
    queue: [],
    index: 0,
    audio: null,
    rate: 1,
    onAyah: null,
  };

  function stopContinuous() {
    continuous.playing = false;
    if (continuous.audio) {
      try {
        continuous.audio.pause();
        continuous.audio.src = '';
      } catch (_) {}
      continuous.audio = null;
    }
    continuous.queue = [];
    continuous.index = 0;
    document.dispatchEvent(new CustomEvent('ayyar:continuous-stop'));
  }

  /**
   * پخش ممتد آیات
   * @param {number[]} globalAyahNumbers
   * @param {{ startIndex?: number, rate?: number, onAyah?: Function }} opts
   */
  function playContinuous(globalAyahNumbers, opts = {}) {
    stop();
    stopContinuous();
    const list = (globalAyahNumbers || []).filter((n) => Number.isFinite(n) && n > 0);
    if (!list.length) {
      notice('آیه‌ای برای پخش پیدا نشد.');
      return Promise.resolve();
    }

    continuous.queue = list;
    continuous.index = Math.max(0, Math.min(opts.startIndex || 0, list.length - 1));
    continuous.rate = Math.min(1.5, Math.max(0.7, opts.rate ?? continuous.rate ?? 1));
    continuous.onAyah = typeof opts.onAyah === 'function' ? opts.onAyah : null;
    continuous.playing = true;
    document.dispatchEvent(new CustomEvent('ayyar:continuous-start', {
      detail: { total: list.length, rate: continuous.rate }
    }));

    return playNextInQueue();
  }

  function setContinuousRate(rate) {
    continuous.rate = Math.min(1.5, Math.max(0.7, rate));
    if (continuous.audio) {
      try { continuous.audio.playbackRate = continuous.rate; } catch (_) {}
    }
    document.dispatchEvent(new CustomEvent('ayyar:continuous-rate', {
      detail: { rate: continuous.rate }
    }));
    return continuous.rate;
  }

  function playNextInQueue() {
    if (!continuous.playing) return Promise.resolve();
    if (continuous.index >= continuous.queue.length) {
      continuous.playing = false;
      document.dispatchEvent(new CustomEvent('ayyar:continuous-end'));
      notice('پایان تلاوت سوره');
      return Promise.resolve();
    }

    const num = continuous.queue[continuous.index];
    const url = `${ALAFASY}/${num}.mp3`;
    const player = new Audio(url);
    player.playbackRate = continuous.rate;
    continuous.audio = player;

    try { continuous.onAyah?.(num, continuous.index); } catch (_) {}
    document.dispatchEvent(new CustomEvent('ayyar:continuous-ayah', {
      detail: {
        number: num,
        index: continuous.index,
        total: continuous.queue.length,
        rate: continuous.rate,
      }
    }));

    return new Promise((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        continuous.audio = null;
        if (!continuous.playing) {
          resolve();
          return;
        }
        continuous.index += 1;
        setTimeout(() => {
          playNextInQueue().then(resolve);
        }, 220);
      };

      player.addEventListener('ended', done);
      player.addEventListener('error', () => {
        notice(`آیه ${num} لود نشد، می‌رویم سراغ بعدی…`);
        done();
      });

      player.play().catch(() => {
        notice('پخش ممتد شروع نشد. یک بار دیگر روی دکمه بزنید.');
        stopContinuous();
        resolve();
      });
    });
  }

  function isContinuousPlaying() {
    return !!continuous.playing;
  }

  function getContinuousState() {
    return {
      playing: continuous.playing,
      index: continuous.index,
      total: continuous.queue.length,
      current: continuous.queue[continuous.index] || null,
      rate: continuous.rate,
    };
  }

  window.LearningAudio = {
    speak,
    stop,
    notice,
    playContinuous,
    stopContinuous,
    setContinuousRate,
    isContinuousPlaying,
    getContinuousState,
    ensureVoices,
  };

  window.addEventListener('pagehide', () => {
    stop();
    stopContinuous();
  });
})();
