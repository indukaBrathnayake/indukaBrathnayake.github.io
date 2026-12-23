// Phone-style photo gallery for portfolio/gallery.html. Photos come from js/gallery-data.js.
(() => {
  const root = document.getElementById('gallery');
  const viewer = document.getElementById('viewer');
  if (!root || !viewer) return;

  // A field is shown only when it has real text (placeholders start with "Add").
  const real = value => typeof value === 'string' && value.trim() !== '' && !/^add\b/i.test(value.trim());
  const photos = (window.galleryPhotos || []).filter(p => {
    if (!p || typeof p.src !== 'string') return false;
    try { return new URL(p.src, document.baseURI).origin === location.origin; } catch { return false; }
  });
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  };

  // Grid: one grid per group, in the order the groups first appear.
  const groups = new Map();
  photos.forEach((photo, index) => {
    const key = real(photo.group) ? photo.group.trim() : '';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(index);
  });
  const thumbs = [];
  for (const [name, indexes] of groups) {
    const block = make('section', 'gal-block');
    if (name) {
      const heading = make('h2', 'gal-group', name);
      block.append(heading);
      block.setAttribute('aria-label', name);
    }
    const grid = make('ul', 'gal');
    for (const i of indexes) {
      const photo = photos[i];
      const item = make('li');
      const button = make('button', 'gal-thumb');
      button.type = 'button';
      button.setAttribute('aria-label', 'Open photo ' + (i + 1) + ' of ' + photos.length + ': ' + (photo.alt || 'photo'));
      const img = make('img');
      img.src = photo.src;
      img.alt = typeof photo.alt === 'string' ? photo.alt : '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.width = Number(photo.width) || 720;
      img.height = Number(photo.height) || 720;
      button.append(img);
      button.addEventListener('click', () => open(i, button));
      thumbs[i] = button;
      // tile shape follows the photo, limited to between 3:2 (wide) and 2:3 (tall)
      item.dataset.ratio = String(Math.min(1.5, Math.max(2 / 3, img.height / img.width)));
      item.append(button);
      grid.append(item);
    }
    block.append(grid);
    root.append(block);
  }
  if (!photos.length) root.append(make('p', 'lead', 'Photos will be added soon.'));

  // Masonry: each tile spans enough 8 px rows to match its shape. Space is reserved
  // from the width and height in the data file, so nothing jumps while images load.
  function layout() {
    for (const grid of root.querySelectorAll('.gal')) {
      const style = getComputedStyle(grid);
      const unit = parseFloat(style.gridAutoRows) || 8;
      const gap = parseFloat(style.rowGap) || 0;
      const first = grid.querySelector('li');
      if (!first) continue;
      const colWidth = first.getBoundingClientRect().width;
      for (const item of grid.children) {
        const height = colWidth * Number(item.dataset.ratio || 1);
        item.style.gridRowEnd = 'span ' + Math.max(1, Math.round((height + gap) / (unit + gap)));
      }
    }
  }
  layout();
  if ('ResizeObserver' in window) new ResizeObserver(layout).observe(root);
  else window.addEventListener('resize', layout);

  // Viewer
  const img = viewer.querySelector('.v-img');
  const count = viewer.querySelector('.v-count');
  const fields = {
    title: viewer.querySelector('.v-title'),
    place: viewer.querySelector('.v-place'),
    date: viewer.querySelector('.v-date'),
    description: viewer.querySelector('.v-desc')
  };
  const closeBtn = viewer.querySelector('.v-close');
  const prevBtn = viewer.querySelector('.v-prev');
  const nextBtn = viewer.querySelector('.v-next');
  let current = 0;
  let opener = null;

  function show(i) {
    current = (i + photos.length) % photos.length;
    const photo = photos[current];
    img.src = photo.src;
    img.alt = typeof photo.alt === 'string' ? photo.alt : '';
    count.textContent = (current + 1) + ' / ' + photos.length;
    for (const [key, el] of Object.entries(fields)) {
      const value = photo[key];
      el.textContent = real(value) ? value.trim() : '';
      el.hidden = !real(value);
    }
    fields.place.parentElement.hidden = fields.place.hidden && fields.date.hidden;
    viewer.setAttribute('aria-label', 'Photo viewer: ' + (real(photo.title) ? photo.title.trim() : 'photo ' + (current + 1)));
    const single = photos.length < 2;
    prevBtn.hidden = single;
    nextBtn.hidden = single;
  }
  function open(i, from) {
    opener = from;
    show(i);
    document.documentElement.classList.add('lock');
    if (typeof viewer.showModal === 'function') viewer.showModal(); else viewer.setAttribute('open', '');
    closeBtn.focus();
  }
  function close() {
    if (viewer.open && typeof viewer.close === 'function') viewer.close(); else viewer.removeAttribute('open');
    document.documentElement.classList.remove('lock');
    if (opener) opener.focus();
  }
  closeBtn.addEventListener('click', close);
  prevBtn.addEventListener('click', () => show(current - 1));
  nextBtn.addEventListener('click', () => show(current + 1));
  viewer.addEventListener('cancel', event => { event.preventDefault(); close(); });
  viewer.addEventListener('click', event => { if (event.target === viewer) close(); });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); }
    else if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); }
    else if (event.key === 'Escape') { event.preventDefault(); close(); }
    else if (event.key === 'Tab') {
      // keep focus inside the viewer
      const items = [...viewer.querySelectorAll('button')].filter(b => !b.hidden);
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      else if (!viewer.contains(document.activeElement)) { event.preventDefault(); first.focus(); }
    }
  });

  // Swipe left or right on a phone
  let startX = null, startY = null;
  const stage = viewer.querySelector('.v-stage');
  stage.addEventListener('touchstart', event => {
    if (event.touches.length !== 1) { startX = null; return; }
    startX = event.touches[0].clientX; startY = event.touches[0].clientY;
  }, { passive: true });
  stage.addEventListener('touchend', event => {
    if (startX === null) return;
    const dx = event.changedTouches[0].clientX - startX;
    const dy = event.changedTouches[0].clientY - startY;
    startX = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();
