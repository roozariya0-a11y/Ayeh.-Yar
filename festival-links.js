/* لینک سریع مستندات جشنواره و حریم خصوصی */
(() => {
  function inject() {
    if (document.getElementById('ayyar-fest-links')) return;
    const el = document.createElement('div');
    el.id = 'ayyar-fest-links';
    el.innerHTML = `
      <style>
        #ayyar-fest-links {
          position: fixed; right: 0.75rem; bottom: calc(5.2rem + env(safe-area-inset-bottom,0px));
          z-index: 80; display: flex; flex-direction: column; gap: 0.35rem;
        }
        #ayyar-fest-links a {
          display: inline-block; background: #fff; border: 1px solid #cce3da; color: #0f4c3a;
          text-decoration: none; font: 600 0.75rem Vazirmatn, Tahoma, sans-serif;
          padding: 0.35rem 0.65rem; border-radius: 999px; box-shadow: 0 4px 14px #0001;
        }
      </style>
      <a href="./docs-tech.html">مستندات فنی / AI</a>
      <a href="./privacy.html">حریم خصوصی</a>
    `;
    document.body.appendChild(el);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject);
  else inject();
})();
