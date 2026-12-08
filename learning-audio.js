/* موتور صدای آموزشی آیه‌یار
   برای استفاده تجاری فقط ضبط‌های مربی را اضافه کنید که حق انتشارشان را دارید. */
(() => {
  const engine = window.speechSynthesis;
  const clips = window.LEARNING_CLIPS || {};
  let active, hide;

  const voices = () => (engine?.getVoices?.() || []).filter((v) => /^ar(?:[-_]|$)/i.test(v.lang));
  voices();

  function notice(message, sticky = false) {
    let el = document.getElementById('learning-audio-status');
    if (!el) {
      el = Object.assign(document.createElement('div'), { id: 'learning-audio-status' });
      el.setAttribute('role', 'status');
      document.body.append(el);
    }
    clearTimeout(hide);
    el.hidden = !message;
    el.textContent = message || '';
    if (message && !sticky) hide = setTimeout(() => { el.hidden = true; }, 5900);
  }

  function stop() {
    if (active) active.cancel();
  }

  function speak(text, { rate = 0.8, kind = 'word', onStart } = {}) {
    stop();
    notice('');
    const clean = text.normalize('NFC').trim();
    return new Promise((resolve) => {
      let timer, cancelPlayback = () => {}, started = 0, done = false;

      const finish = (message, ok = false) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        active = null;
        cancelPlayback();
        if (message) notice(message);
        resolve(ok ? Math.max(1, performance.now() - started) : 0);
      };

      active = { cancel: () => finish() };

      const begin = () => {
        if (done || started) return;
        started = performance.now();
        onStart?.();
      };

      timer = setTimeout(() => finish('صدا دیر آماده شد. یک بار دیگر امتحان کنید.'), 24000);

      const path = clips[kind]?.[clean];
      if (path) {
        const player = new Audio(path);
        cancelPlayback = () => { player.pause(); };
        player.playbackRate = Math.min(1.35, Math.max(0.65, rate));
        player.onplaying = begin;
        player.onended = () => finish(null, !!started);
        player.onerror = () => finish('فایل صوتی این عبارت پیدا نشد. تلفظ خودکار را امتحان می‌کنیم.');
        try {
          Promise.resolve(player.play()).catch(() => finish('پخش صدا شروع نشد. یک بار دیگر تلاش کنید.'));
        } catch {
          finish('پخش صدا شروع نشد.');
        }
        return;
      }

      const voice = voices().sort((a, b) =>
        Number(b.localService) - Number(a.localService) ||
        Number(/^ar-SA$/i.test(b.lang)) - Number(/^ar-SA$/i.test(a.lang)))[0];

      if (!engine || !window.SpeechSynthesisUtterance || !voice) {
        finish('روی این دستگاه صدای عربی نصب نیست. از تنظیمات گوشی یا مرورگر، زبان عربی را اضافه کنید تا تلفظ پخش شود.');
        return;
      }

      const u = new SpeechSynthesisUtterance(clean);
      cancelPlayback = () => { if (engine.speaking || engine.pending) engine.cancel(); };
      u.voice = voice;
      u.lang = voice.lang;
      u.rate = Math.min(1.2, Math.max(0.5, rate));
      u.onstart = begin;
      u.onend = () => finish(null, !!started);
      u.onerror = () => finish('پخش تلفظ انجام نشد. اتصال یا تنظیمات صدا را بررسی کنید.');
      try {
        engine.speak(u);
      } catch {
        finish('موتور صدا در دسترس نیست.');
      }
    });
  }

  window.LearningAudio = { speak, stop, notice };
  window.addEventListener('pagehide', stop);
})();
