// Certificate viewer for portfolio/credentials.html. Links with data-view open their image full screen.
// Without JavaScript the same links simply open the image.
(() => {
  const viewer = document.getElementById('viewer');
  if (!viewer) return;
  const img = viewer.querySelector('.v-img');
  const title = viewer.querySelector('.v-title');
  const meta = viewer.querySelector('.v-place');
  const full = viewer.querySelector('.v-open');
  const closeBtn = viewer.querySelector('.v-close');
  let opener = null;

  function open(link) {
    opener = link;
    img.src = link.href;
    img.alt = link.dataset.alt || '';
    title.textContent = link.dataset.title || '';
    meta.textContent = link.dataset.meta || '';
    full.href = link.href;
    viewer.setAttribute('aria-label', 'Certificate viewer: ' + (link.dataset.title || 'certificate'));
    document.documentElement.classList.add('lock');
    if (typeof viewer.showModal === 'function') viewer.showModal(); else viewer.setAttribute('open', '');
    closeBtn.focus();
  }
  function close() {
    if (viewer.open && typeof viewer.close === 'function') viewer.close(); else viewer.removeAttribute('open');
    document.documentElement.classList.remove('lock');
    if (opener) opener.focus();
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-view]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    open(link);
  });
  closeBtn.addEventListener('click', close);
  viewer.addEventListener('cancel', event => { event.preventDefault(); close(); });
  viewer.addEventListener('click', event => { if (event.target === viewer) close(); });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key !== 'Tab') return;
    // keep focus inside the viewer
    const items = [closeBtn, full];
    const i = items.indexOf(document.activeElement);
    event.preventDefault();
    items[(i + (event.shiftKey ? -1 : 1) + items.length) % items.length].focus();
  });
})();
