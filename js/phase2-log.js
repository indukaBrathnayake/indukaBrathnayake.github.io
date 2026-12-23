(() => {
  const total = 14;
  const updates = new Map();
  for (const update of window.phase2Weeks || []) {
    if (update && Number.isInteger(update.week) && update.week >= 1 && update.week <= total &&
        typeof update.title === 'string' && update.title.trim() &&
        typeof update.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(update.date) &&
        Number.isFinite(Date.parse(update.date))) {
      updates.set(update.week, update);
    }
  }

  const container = document.querySelector('#phase2-weeks');
  const make = (tag, text, className) => {
    const element = document.createElement(tag);
    element.textContent = text;
    if (className) element.className = className;
    return element;
  };
  const formatDate = isoDate => new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium', timeZone: 'UTC'
  }).format(new Date(isoDate + 'T00:00:00Z'));

  const latest = [...updates.values()].sort((a, b) => b.date.localeCompare(a.date) || b.week - a.week)[0];
  document.querySelector('#phase2-count').textContent = updates.size + ' of ' + total + ' weeks published';
  if (latest) {
    const label = make('time', formatDate(latest.date));
    label.dateTime = latest.date;
    const link = make('a', 'Week ' + latest.week + ' · ' + latest.title);
    link.href = (container ? '' : 'portfolio/') + '#phase2-week-' + latest.week;
    document.querySelector('#phase2-latest').replaceChildren(label, ' · ', link);
  }
  if (!container) return;
  document.querySelector('#phase2-progress').value = updates.size;
  document.querySelector('#phase2-percent').textContent = Math.round(100 * updates.size / total) + '%';

  for (let week = 1; week <= total; week++) {
    const update = updates.get(week);
    if (!update) {
      const pending = make('div', '', 'phase-week week-pending');
      pending.append(make('span', 'Week ' + week), make('span', 'Upcoming', 'week-status'));
      container.append(pending);
      continue;
    }
    const entry = make('details', '', 'phase-week');
    entry.id = 'phase2-week-' + week;
    const summary = make('summary', '');
    summary.append(make('span', 'Week ' + week + ' · ' + update.title, 'week-title'), make('span', 'Published', 'week-status published'));
    const body = make('div', '', 'phase-week-body');
    const date = make('time', formatDate(update.date));
    date.dateTime = update.date;
    body.append(date);

    for (const [label, value] of [
      ['Goal', update.goal], ['Work', update.work],
      ['Result', update.result], ['Next', update.next]
    ]) {
      if (typeof value === 'string' && value.trim()) body.append(make('h3', label), make('p', value));
    }
    if (Array.isArray(update.files)) {
      const list = make('ul', '');
      for (const file of update.files) {
        if (!file?.path || !file.label) continue;
        let url;
        try {
          url = new URL(file.path, document.baseURI);
        } catch {
          continue;
        }
        if (url.protocol !== 'https:' || url.hostname !== 'github.com') continue;
        const item = make('li', '');
        const link = make('a', file.label);
        link.href = url.href;
        item.append(link);
        list.append(item);
      }
      if (list.childElementCount) body.append(make('h3', 'Project links'), list);
    }
    if (latest && update.week === latest.week) {
      entry.classList.add('latest');
      summary.insertBefore(make('span', 'Latest', 'week-status latest-tag'), summary.lastChild);
    }
    entry.append(summary, body);
    container.append(entry);
  }

  function openLinkedWeek() {
    if (!/^#phase2-week-\d+$/.test(location.hash)) return;
    const week = document.getElementById(location.hash.slice(1));
    if (week) {
      week.open = true;
      week.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', openLinkedWeek);
  // A click on a link to the week already in the address bar fires no hashchange, so handle it here.
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#phase2-week-"]');
    if (link && link.getAttribute('href') === location.hash) openLinkedWeek();
  });
  openLinkedWeek();
})();
