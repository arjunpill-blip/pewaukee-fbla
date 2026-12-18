/* Pewaukee FBLA site behaviour: menu, scroll reveals, counters, map, event explorer, judge picker, forms. */
(() => {
  const d = document;
  d.documentElement.classList.add('js');

  /* first-visit intro: remove it when it has lifted away, or at once on Skip / any key / any click */
  const intro = d.getElementById('intro');
  if (intro && d.documentElement.classList.contains('intro-on')) {
    try { sessionStorage.setItem('fbla-intro', '1'); } catch {}
    let gone = false;
    const finish = () => { if (gone) return; gone = true; d.documentElement.classList.add('intro-done'); intro.remove(); d.documentElement.classList.remove('intro-on'); };
    const skip = () => { if (gone) return; intro.classList.add('is-leaving'); d.documentElement.classList.add('intro-done'); setTimeout(finish, 600); };
    intro.addEventListener('click', skip);
    d.addEventListener('keydown', skip, { once: true });
    intro.addEventListener('animationend', (e) => { if (e.target === intro) finish(); });
    setTimeout(finish, 4200);
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* conference dates hide themselves once the day has passed, even if nobody rebuilds the site */
  d.querySelectorAll('[data-until]').forEach((el) => { if (Date.now() > Date.parse(el.dataset.until)) el.textContent = el.dataset.after; });

  /* phone menu */
  const hdr = d.querySelector('.hdr'), tgl = d.querySelector('.hdr__toggle');
  if (hdr && tgl) {
    const set = (open) => { hdr.toggleAttribute('data-open', open); tgl.setAttribute('aria-expanded', String(open)); };
    tgl.addEventListener('click', () => set(!hdr.hasAttribute('data-open')));
    d.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
    hdr.querySelectorAll('.hdr__nav a').forEach((a) => a.addEventListener('click', () => set(false)));
  }

  /* advisor years ("Chapter advisor for 17 years"), recounted from the visitor's clock so it never goes stale */
  d.querySelectorAll('[data-since]').forEach((el) => {
    const fake = Date.parse(new URLSearchParams(location.search).get('voyage-now') || ''); // same preview switch as the voyage map
    const since = Number(el.dataset.since), now = new Date(Number.isFinite(fake) ? fake : Date.now());
    const schoolYear = now.getMonth() >= 7 ? now.getFullYear() : now.getFullYear() - 1; // the year flips on August 1
    if (since > 1900 && schoolYear >= since) el.textContent = String(schoolYear - since + 1);
  });

  /* counters */
  const count = (el) => {
    const end = Number(el.dataset.count); if (still || !end) return;
    const t0 = performance.now(), dur = 1400;
    const tick = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
    el.textContent = '0'; requestAnimationFrame(tick);
  };

  /* reveal on scroll (also starts counters, the map route and score bars) */
  const targets = d.querySelectorAll('.reveal, [data-draw]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('in');
        e.target.querySelectorAll('[data-count]').forEach(count);
        io.unobserve(e.target);
      }
    }, { threshold: .18, rootMargin: '0px 0px -40px 0px' });
    targets.forEach((t) => io.observe(t));
  } else targets.forEach((t) => t.classList.add('in'));

  /* event explorer: how you compete (chips) + career cluster + grades 9-10 + search, all combined */
  const ex = d.querySelector('[data-filters]');
  const cards = [...d.querySelectorAll('[data-ecards] > li')], empty = d.querySelector('[data-empty]');
  if (ex && cards.length) {
    const FORMAT = { test: ['OT'], present: ['PRES'], live: ['RP', 'I'], build: ['PJA', 'PROD'] };
    const search = ex.querySelector('[data-search]'), cluster = ex.querySelector('[data-cluster]'), junior = ex.querySelector('[data-junior]'), out = ex.querySelector('[data-count-out]');
    const chips = [...ex.querySelectorAll('[data-format]')];
    let format = 'all';
    const apply = () => {
      const q = (search?.value || '').trim().toLowerCase(), cl = cluster?.value || '', jr = !!junior?.checked;
      let shown = 0;
      for (const c of cards) {
        const els = (c.dataset.el || '').split(' ');
        const ok = (format === 'all' || (FORMAT[format] || []).some((x) => els.includes(x)))
          && (!cl || c.dataset.cluster === cl) && (!jr || c.dataset.junior === '1')
          && (!q || q.split(/\s+/).every((w) => c.dataset.name.includes(w)));
        if (c.hidden === ok) { c.hidden = !ok; if (ok) { c.style.animation = 'none'; c.offsetHeight; c.style.animation = ''; } }
        if (ok) shown++;
      }
      if (empty) empty.hidden = shown > 0;
      if (out) out.textContent = shown === cards.length ? `Showing all ${shown} events` : `Showing ${shown} of ${cards.length} events`;
    };
    const pick = (key) => {
      format = FORMAT[key] ? key : 'all';
      chips.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.format === format)));
      apply();
    };
    ex.addEventListener('click', (e) => { const b = e.target.closest('[data-format]'); if (b) pick(b.dataset.format); });
    search?.addEventListener('input', apply);
    cluster?.addEventListener('change', apply);
    junior?.addEventListener('change', apply);
    // links like compete.html?format=present#events (from the home page) open with that filter on
    const want = new URLSearchParams(location.search).get('format');
    if (want) pick(want);
    // "See it" / "Find" from the quiz or the saved list: clear the filters, search that event, show it
    d.addEventListener('fbla:find', (e) => {
      const name = e.detail, card = cards.find((c) => c.querySelector('.ecard__t')?.textContent === name);
      if (!card) return;
      pick('all'); if (cluster) cluster.value = ''; if (junior) junior.checked = false;
      if (search) search.value = name.toLowerCase();
      apply();
      card.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
      card.classList.remove('is-flash'); card.offsetWidth; card.classList.add('is-flash');
      setTimeout(() => card.querySelector('[data-star]')?.focus({ preventScroll: true }), still ? 0 : 500);
    });
  }


  /* ---------- student tools: saved events (stars + treasure chest), event quiz, calendar menus ---------- */
  const tpl = (k) => d.querySelector(`template[data-tpl="${k}"]`);
  const byName = new Map(cards.map((c) => [c.querySelector('.ecard__t')?.textContent || '', c]));
  const findEvent = (name) => d.dispatchEvent(new CustomEvent('fbla:find', { detail: name }));

  /* saved list: names in localStorage (this device only); every star on the page stays in sync */
  const LS = 'fbla-saved-events';
  let saved = [];
  try { const v = JSON.parse(localStorage.getItem(LS) || '[]'); if (Array.isArray(v)) saved = v.filter((x) => typeof x === 'string' && byName.has(x)); } catch {}
  const store = () => { try { localStorage.setItem(LS, JSON.stringify(saved)); } catch {} };
  const syncStars = () => d.querySelectorAll('[data-star]').forEach((b) => {
    const n = b.dataset.star; if (!n) return;
    const on = saved.includes(n);
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-label', `${on ? 'Remove' : 'Save'} ${n} ${on ? 'from' : 'to'} my list`);
  });
  const fab = d.querySelector('[data-chest-open]'), fabN = d.querySelector('[data-chest-count]');
  const dlg = d.querySelector('dialog[data-chest]');
  let chestMode = 'mine', sharedNames = [];
  const updateFab = (bump) => {
    if (!fab) return;
    fab.hidden = !saved.length;
    if (fabN) fabN.textContent = String(saved.length);
    fab.setAttribute('aria-label', `My list: ${saved.length} saved event${saved.length === 1 ? '' : 's'}`);
    if (bump && !still) { fab.classList.remove('is-bump'); fab.offsetWidth; fab.classList.add('is-bump'); }
  };
  const setSaved = (n, on) => {
    const has = saved.includes(n);
    if (on && !has) saved.push(n); else if (!on && has) saved = saved.filter((x) => x !== n);
  };
  d.addEventListener('click', (e) => {
    const b = e.target.closest('[data-star]');
    if (!b || !b.dataset.star) return;
    const n = b.dataset.star, on = !saved.includes(n);
    setSaved(n, on); store(); syncStars(); updateFab(on);
    if (!still) { b.classList.remove('is-pop'); b.offsetWidth; b.classList.add('is-pop'); }
    if (dlg && dlg.open && chestMode === 'mine') renderChest();
  });

  /* the treasure chest panel */
  const ch = dlg ? {
    list: dlg.querySelector('[data-chest-list]'), empty: dlg.querySelector('[data-chest-empty]'), title: dlg.querySelector('[data-chest-title]'),
    kicker: dlg.querySelector('[data-chest-kicker]'), note: dlg.querySelector('[data-chest-note]'), status: dlg.querySelector('[data-chest-status]'),
    share: dlg.querySelector('[data-chest-share]'), mail: dlg.querySelector('[data-chest-mail]'), clear: dlg.querySelector('[data-chest-clear]'),
    saveall: dlg.querySelector('[data-chest-saveall]'), linkbox: dlg.querySelector('[data-chest-linkbox]'), link: dlg.querySelector('[data-chest-link]'),
  } : null;
  const pageUrl = () => location.href.split(/[?#]/)[0];
  const shareUrl = (names) => `${pageUrl()}?list=${encodeURIComponent(names.join('~'))}#events`;
  let clearArmed = 0;
  function renderChest() {
    if (!ch) return;
    const mine = chestMode === 'mine', names = mine ? saved : sharedNames;
    ch.list.textContent = '';
    for (const n of names) {
      const card = byName.get(n), row = tpl('chest-item')?.content.firstElementChild?.cloneNode(true);
      if (!card || !row) continue;
      const ic = row.querySelector('.chest__ic'), src = card.querySelector('.ecard__ic');
      ic.innerHTML = src ? src.innerHTML : '';
      const v = [...card.classList].find((c) => /^ecard--\d$/.test(c)); if (v) ic.classList.add(v);
      row.querySelector('.chest__txt b').textContent = n;
      row.querySelector('.chest__txt span').textContent = card.dataset.cluster || '';
      row.querySelector('.chest__go').dataset.find = n;
      row.querySelector('[data-star]').dataset.star = n;
      ch.list.appendChild(row);
    }
    syncStars();
    ch.empty.hidden = names.length > 0;
    ch.kicker.textContent = mine ? 'Your treasure list' : 'Shared with you';
    ch.title.textContent = mine ? (names.length ? `${names.length} saved event${names.length === 1 ? '' : 's'}` : 'Nothing saved yet') : `${names.length} event${names.length === 1 ? '' : 's'} from a crewmate`;
    ch.share.hidden = !mine || !names.length; ch.mail.hidden = !mine || !names.length; ch.clear.hidden = !mine || !names.length;
    ch.saveall.hidden = mine || !names.length || names.every((n) => saved.includes(n));
    if (mine && names.length) {
      const body = `Hi! These are the FBLA events I'm interested in:\n\n${names.map((n) => `- ${n} (${byName.get(n)?.dataset.cluster || ''})`).join('\n')}\n\nMy list on the chapter website: ${shareUrl(names)}`;
      ch.mail.href = `mailto:${(ch.mail.getAttribute('href') || '').replace(/^mailto:/, '').split('?')[0]}?subject=${encodeURIComponent('My FBLA event list')}&body=${encodeURIComponent(body)}`;
    }
    ch.clear.textContent = 'Clear list'; clearArmed = 0;
  }
  const openChest = (mode, names, note) => {
    if (!dlg) return;
    chestMode = mode; if (names) sharedNames = names;
    ch.status.textContent = ''; ch.linkbox.hidden = true;
    ch.note.hidden = !note; ch.note.textContent = note || '';
    renderChest();
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
  };
  const closeChest = () => { if (dlg?.open) { if (dlg.close) dlg.close(); else dlg.removeAttribute('open'); } };
  if (dlg) {
    fab?.addEventListener('click', () => openChest('mine'));
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) { closeChest(); return; } // tap on the dimmed backdrop
      if (e.target.closest('[data-chest-close]')) { closeChest(); return; }
      const go = e.target.closest('[data-find]');
      if (go) { e.preventDefault(); closeChest(); findEvent(go.dataset.find); return; }
      if (e.target.closest('[data-chest-saveall]')) {
        sharedNames.forEach((n) => setSaved(n, true)); store(); syncStars(); updateFab(true);
        ch.saveall.hidden = true; ch.status.textContent = 'Saved to your list.';
        return;
      }
      if (e.target.closest('[data-chest-clear]')) {
        if (!clearArmed) { clearArmed = 1; ch.clear.textContent = 'Tap again to clear'; setTimeout(() => { if (clearArmed) { clearArmed = 0; ch.clear.textContent = 'Clear list'; } }, 3500); return; }
        saved = []; store(); syncStars(); updateFab(false); renderChest(); ch.status.textContent = 'List cleared.';
        return;
      }
      if (e.target.closest('[data-chest-share]')) {
        const url = shareUrl(saved);
        const showBox = () => { ch.linkbox.hidden = false; ch.link.value = url; ch.link.focus(); ch.link.select(); ch.status.textContent = 'Copy the link above and send it to anyone.'; };
        if (navigator.share && matchMedia('(pointer: coarse)').matches) navigator.share({ title: 'My FBLA event list', text: 'FBLA events I\'m looking at', url }).catch(() => {});
        else if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(() => { ch.status.textContent = 'Link copied! Paste it in a message to share your list.'; }, showBox);
        else showBox();
      }
    });
    // a shared link (compete.html?list=...) opens the panel with that list
    const raw = new URLSearchParams(location.search).get('list');
    if (raw) {
      const all = raw.split('~').map((x) => x.trim()).filter(Boolean), found = [...new Set(all.filter((n) => byName.has(n)))], gone = all.length - found.length;
      if (found.length) openChest('shared', found, `Someone shared their list with you. Tap the star on any event to save it to your own list.${gone ? ` ${gone} event${gone === 1 ? ' is' : 's are'} no longer on this year's list.` : ''}`);
      try { history.replaceState(null, '', pageUrl() + location.hash); } catch {}
    }
  }
  syncStars(); updateFab(false);

  /* "Find your treasure": five clues, then the events that fit */
  const qz = d.querySelector('[data-quiz]');
  if (qz && cards.length) {
    const steps = [...qz.querySelectorAll('.qz-step')], next = qz.querySelector('[data-qz-next]'), back = qz.querySelector('[data-qz-back]');
    const count = qz.querySelector('[data-qz-count]'), stops = [...qz.querySelectorAll('.qz-stop')], ship = qz.querySelector('.qz-ship'), done = qz.querySelector('.qz-trail__done');
    const res = d.querySelector('[data-qz-done]'), resList = res?.querySelector('[data-qz-res]'), card = qz.closest('.qz');
    const XS = [44, 148, 252, 356, 460], PCT = [0, 23, 43, 62, 81];
    let at = 0, byPointer = false, timer = 0;
    const val = (k) => qz.querySelector(`input[name="qz-${k}"]:checked`);
    const show = (n, focus) => {
      at = n; clearTimeout(timer);
      steps.forEach((s, i) => { s.hidden = i !== n; });
      count.textContent = `Clue ${n + 1} of ${steps.length}`;
      next.innerHTML = next.innerHTML.replace(/^[^<]*/, n === steps.length - 1 ? 'Show my treasure ' : 'Next clue ');
      next.disabled = !steps[n].querySelector('input:checked');
      back.hidden = n === 0;
      stops.forEach((s, i) => { s.classList.toggle('is-done', i < n); s.classList.toggle('is-now', i === n); });
      if (ship) ship.style.transform = `translate(${XS[n]}px, 0px)`;
      if (done) done.style.strokeDasharray = `${PCT[n]} 100`;
      if (focus) { steps[n].setAttribute('tabindex', '-1'); steps[n].focus({ preventScroll: true }); }
    };
    const advance = () => { if (!steps[at].querySelector('input:checked')) return; if (at < steps.length - 1) show(at + 1, true); else finish(); };
    qz.addEventListener('pointerdown', () => { byPointer = true; });
    qz.addEventListener('keydown', () => { byPointer = false; });
    qz.addEventListener('change', (e) => {
      const r = e.target.closest('input[type=radio]'); if (!r) return;
      steps[at].querySelectorAll('.qz-opt').forEach((l) => l.classList.toggle('is-on', l.contains(r)));
      next.disabled = false;
      if (byPointer) { clearTimeout(timer); timer = setTimeout(advance, still ? 120 : 420); }
    });
    qz.addEventListener('submit', (e) => { e.preventDefault(); advance(); });
    back.addEventListener('click', () => { if (at > 0) show(at - 1, true); });

    const STYLE = { test: [['OT'], 'Has a test'], present: [['PRES'], 'Presentation'], live: [['RP', 'I'], 'Role play or interview'], build: [['PJA', 'PROD'], 'Built ahead'] };
    const SPEAK = ['PRES', 'S', 'I', 'RP'];
    const span = (t) => { const m = String(t || '1').match(/(\d+)\D*(\d+)?/); const a = m ? Number(m[1]) : 1; return [a, m && m[2] ? Number(m[2]) : a]; };
    const finish = () => {
      const grade = Number(val('grade')?.value || 9), style = val('style')?.value, crew = val('crew')?.value, stage = val('stage')?.value;
      const worldIn = val('world'), worlds = (worldIn?.dataset.clusters || '').split('|'), worldName = worldIn?.closest('.qz-opt')?.querySelector('.qz-opt__t')?.textContent || '';
      const scored = cards.map((c, idx) => {
        const el = (c.dataset.el || '').split(' '), jr = c.dataset.junior === '1', [mn, mx] = span(c.dataset.team);
        if (grade >= 11 && jr) return null;
        let sc = 0; const why = [];
        const st = STYLE[style];
        if (st && st[0].some((x) => el.includes(x))) { sc += 5; why.push(st[1]); }
        if (worlds.includes(c.dataset.cluster)) { sc += 4; why.push(worldName); }
        if (crew === 'solo') { if (mn > 1) sc -= 6; else if (mx === 1) { sc += 2; why.push('Solo'); } else { sc += 1; why.push('Solo or team'); } }
        if (crew === 'team') { if (mx > 1) { sc += 2; why.push(`Team of ${c.dataset.team}`); } else sc -= 2; }
        const speaks = el.some((x) => SPEAK.includes(x));
        if (stage === 'love' && speaks) { sc += 2; why.push('Speak to judges'); }
        if (stage === 'no') { if (speaks) sc -= 5; else { sc += 2; why.push('No speaking'); } }
        if (grade <= 10 && jr) { sc += 2; why.push('For 9th & 10th graders'); }
        return { c, idx, sc, why: why.slice(0, 3) };
      }).filter(Boolean).sort((a, b) => b.sc - a.sc || a.idx - b.idx).slice(0, 5);
      resList.textContent = '';
      scored.forEach((r, i) => {
        const li = tpl('qz-res')?.content.firstElementChild?.cloneNode(true); if (!li) return;
        const name = r.c.querySelector('.ecard__t')?.textContent || '';
        li.style.setProperty('--i', String(i));
        li.querySelector('.qz-r__n').textContent = String(i + 1);
        li.querySelector('.qz-r__t').textContent = name;
        li.querySelector('.qz-r__g').textContent = r.c.dataset.cluster || '';
        const why = li.querySelector('.qz-r__why');
        r.why.forEach((w) => { const s = d.createElement('span'); s.className = 'qz-why'; s.textContent = w; why.appendChild(s); });
        li.querySelector('[data-star]').dataset.star = name;
        li.querySelector('.qz-r__go').dataset.find = name;
        resList.appendChild(li);
      });
      const total = res.querySelector('[data-qz-total]'); if (total) total.textContent = String(scored.length);
      const sa = res.querySelector('[data-qz-saveall]'); sa.disabled = false; sa.lastChild.textContent = 'Save all to my list';
      syncStars();
      qz.hidden = true; res.hidden = false;
      res.classList.remove('is-open'); requestAnimationFrame(() => requestAnimationFrame(() => res.classList.add('is-open')));
      if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
      res.focus({ preventScroll: true });
    };
    res?.addEventListener('click', (e) => {
      const go = e.target.closest('[data-find]');
      if (go) { e.preventDefault(); findEvent(go.dataset.find); return; }
      const sa = e.target.closest('[data-qz-saveall]');
      if (sa) {
        resList.querySelectorAll('[data-star]').forEach((b) => setSaved(b.dataset.star, true));
        store(); syncStars(); updateFab(true);
        sa.disabled = true; sa.lastChild.textContent = 'Saved to your list';
        return;
      }
      if (e.target.closest('[data-qz-again]')) {
        qz.reset(); qz.querySelectorAll('.qz-opt.is-on').forEach((l) => l.classList.remove('is-on'));
        res.hidden = true; res.classList.remove('is-open'); qz.hidden = false; show(0, true);
        if (card && card.getBoundingClientRect().top < 0) card.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
      }
    });
    show(0, false);
  }

  /* add-to-calendar menus: one open at a time; close on an outside tap or Escape */
  d.addEventListener('click', (e) => d.querySelectorAll('details.cal[open]').forEach((x) => { if (!x.contains(e.target)) x.open = false; }));
  d.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    d.querySelectorAll('details.cal[open]').forEach((x) => { x.open = false; x.querySelector('summary')?.focus(); });
  });

  /* judge picker: three events at most */
  const picker = d.querySelector('[data-pick-max]');
  if (picker) {
    const max = Number(picker.dataset.pickMax), boxes = [...picker.querySelectorAll('input[type=checkbox]')], out = picker.querySelector('[data-pick-count]');
    picker.addEventListener('change', () => {
      const on = boxes.filter((b) => b.checked);
      boxes.forEach((b) => { b.disabled = !b.checked && on.length >= max; });
      out.textContent = `${on.length} of ${max} chosen${on.length ? ': ' + on.map((b) => b.value).join(', ') : ''}`;
      out.toggleAttribute('data-full', on.length >= max);
    });
  }

  /* confetti in school colours */
  const burst = (x, y) => {
    if (still) return;
    const colours = ['#C8102E', '#111111', '#F2B33D', '#ffffff'];
    for (let i = 0; i < 60; i++) {
      const p = d.createElement('i'); p.className = 'burst';
      const a = Math.random() * Math.PI * 2, r = 120 + Math.random() * 260;
      p.style.cssText = `left:${x}px;top:${y}px;background:${colours[i % 4]};--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r - 120}px;--r:${Math.random() * 720}deg`;
      d.body.appendChild(p); setTimeout(() => p.remove(), 1500);
    }
  };

  /* forms: validate, post to the chapter's Google Apps Script, or say plainly that this copy is a preview */
  d.querySelectorAll('form[data-form]').forEach((form) => {
    const status = form.querySelector('.form__status');
    const say = (kind, text) => { status.dataset.kind = kind; status.textContent = text; };
    /* success: a message-in-a-bottle card with a wax seal (built with DOM calls, so the text stays plain text) */
    const BOTTLE = '<svg class="sent__art" viewBox="0 0 160 120" aria-hidden="true"><g class="sent__waves" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"><path d="M-40 92q10-8 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0"/><path d="M-30 104q10-8 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0" opacity=".45"/></g><g class="sent__bottle"><g transform="rotate(-24 80 62)"><rect x="44" y="44" width="64" height="34" rx="16" fill="#d7efe4" stroke="#111" stroke-width="3"/><path d="M108 52h12v18h-12z" fill="#d7efe4" stroke="#111" stroke-width="3" stroke-linejoin="round"/><rect x="120" y="54" width="10" height="14" rx="3" fill="#b07a45" stroke="#111" stroke-width="3"/><rect x="56" y="52" width="40" height="18" rx="5" fill="#f7ecd3" stroke="#111" stroke-width="2.5"/><path d="M62 58h28M62 64h20" stroke="#C8102E" stroke-width="2.5" stroke-linecap="round"/><path d="M50 50q6-4 14-3" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".9"/></g></g></svg>';
    const SEAL = '<svg class="sent__seal" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4l8 9 12-4 3 12 12 3-4 12 9 8-9 8 4 12-12 3-3 12-12-4-8 9-8-9-12 4-3-12-12-3 4-12-9-8 9-8-4-12 12-3 3-12 12 4z" fill="#C8102E" stroke="#8a0a1f" stroke-width="2.5"/><circle cx="50" cy="50" r="29" fill="none" stroke="#ff9aa6" stroke-width="2" stroke-dasharray="3 4"/><text x="50" y="57" text-anchor="middle" font-family="Big Shoulders Display, Archivo, sans-serif" font-weight="900" font-size="22" letter-spacing="1" fill="#fff">SENT</text></svg>';
    const celebrate = (text) => {
      status.dataset.kind = 'sent'; status.textContent = '';
      const card = d.createElement('div'); card.className = 'sent';
      card.insertAdjacentHTML('beforeend', BOTTLE + SEAL);
      const words = d.createElement('div'); words.className = 'sent__words';
      [['sent__kicker', form.dataset.sentKicker], ['sent__title', form.dataset.sentTitle], ['sent__body', text]].forEach(([c, t]) => {
        if (!t) return; const p = d.createElement('p'); p.className = c; p.textContent = t; words.appendChild(p);
      });
      card.appendChild(words); status.appendChild(card);
      if (!still && status.getBoundingClientRect().bottom > innerHeight) status.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      form.querySelectorAll('.field__err').forEach((x) => x.remove());
      let bad = null;
      form.querySelectorAll('[required]').forEach((f) => {
        const ok = f.type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value.trim()) : f.value.trim() !== '';
        f.setAttribute('aria-invalid', String(!ok));
        if (!ok) {
          const m = d.createElement('p'); m.className = 'field__err'; m.id = f.id + '-err';
          m.textContent = f.type === 'email' ? 'Enter an email address with an @.' : 'This one is needed.';
          f.setAttribute('aria-describedby', m.id); f.closest('.field').appendChild(m); bad = bad || f;
        }
      });
      const picker = form.querySelector('[data-pick-max]');
      if (!bad && picker && !picker.querySelector('input:checked')) { say('err', 'Choose at least one event you would like to judge.'); return; }
      if (bad) { bad.focus(); return; }
      if (form.website?.value) return;
      const btn = form.querySelector('[type=submit]'); btn.disabled = true;
      const data = new URLSearchParams(); data.append('formType', form.dataset.form);
      new FormData(form).forEach((v, k) => { if (k !== 'website') data.append(k, v); });
      const done = () => { form.reset(); picker?.dispatchEvent(new Event('change')); const r = btn.getBoundingClientRect(); burst(r.left + r.width / 2, r.top); };
      try {
        if (!form.dataset.endpoint) {
          await new Promise((r) => setTimeout(r, 500));
          say('preview', 'Preview mode: this form is not connected yet, so nothing was sent. Email ' + form.dataset.email + ' in the meantime.');
          return;
        }
        const res = await fetch(form.dataset.endpoint, { method: 'POST', body: data });
        const json = await res.json().catch(() => null);
        if (json && json.status === 'busy') { say('err', 'Lots of forms are coming in right now. Wait a minute and press the button again, or email ' + form.dataset.email + '.'); return; }
        if (!json || json.status !== 'success') throw new Error('failed');
        celebrate(form.dataset.sent); done();
      } catch { say('err', 'That did not go through. Try again, or email ' + form.dataset.email + '.'); }
      finally { btn.disabled = false; }
    });
  });

  /* ---------- live voyage map ----------
     The ship's place in the season comes from the visitor's clock and the dates baked into
     data-voyage at build time, so nothing here needs a server: it runs the same from a file.
     Add ?voyage-now=2027-04-05T10:00 to a page URL to preview any moment of the season. */
  const LETTERS = {
    F: [[[0, 0], [0, 6]], [[0, 0], [3, 0]], [[0, 3], [2.4, 3]]],
    B: [[[0, 0], [0, 6]], [[0, 0], [2.3, 0], [3, .7], [3, 2.3], [2.3, 3], [0, 3]], [[0, 3], [2.5, 3], [3.2, 3.7], [3.2, 5.3], [2.5, 6], [0, 6]]],
    L: [[[0, 0], [0, 6], [3, 6]]],
    A: [[[0, 6], [1.6, 0], [3.2, 6]], [[.8, 3.7], [2.4, 3.7]]],
  };
  const glyph = (ch, step) => {
    const pts = [];
    for (const line of LETTERS[ch]) for (let i = 1; i < line.length; i++) {
      const [x0, y0] = line[i - 1], [x1, y1] = line[i], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
      for (let k = i === 1 ? 0 : 1; k <= n; k++) pts.push([x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n]);
    }
    return pts;
  };
  const fake = Date.parse(new URLSearchParams(location.search).get('voyage-now') || '');
  const skew = Number.isFinite(fake) ? fake - Date.now() : 0;
  const clock = () => Date.now() + skew;
  const pad = (n) => String(n).padStart(2, '0');

  d.querySelectorAll('[data-voyage]').forEach((root) => {
    let V; try { V = JSON.parse(root.dataset.voyage); } catch { return; }
    const $ = (s) => root.querySelector(s), $$ = (s) => [...root.querySelectorAll(s)];
    const world = $('.vy-world'), ship = $('.vy-ship'), segs = $$('.vy-seg'), trails = $$('.vy-trail'), crew = $$('.vy-pirate');
    const box = $('.vy-map'), cv = $('.vy-fx'), hudEl = $('.vy-hud');
    const hud = { kicker: $('[data-hud=kicker]'), title: $('[data-hud=title]'), sub: $('[data-hud=sub]'), sr: $('[data-hud=sr]'), d: $('[data-u=d]'), h: $('[data-u=h]'), m: $('[data-u=m]'), s: $('[data-u=s]') };
    if (!world || !ship || segs.length !== 3 || !Array.isArray(V.seasons) || !V.seasons.length || V.seasons.some((s) => !s.stops || s.stops.length !== 3)) return;
    const places = $$('.vy-place');
    const lens = segs.map((p) => p.getTotalLength() || 1);
    const ok = (n) => typeof n === 'number' && Number.isFinite(n);

    /* where in the season are we? g runs 0 (home port) → 3 (nationals) along the route */
    /* which season is today in? (each runs Aug 1 to Jul 31; the list comes from site.ts, so the map rolls over on its own) */
    const seasonAt = (t) => V.seasons.find((s) => t >= s.seasonStart && t <= s.seasonEnd) || (t < V.seasons[0].seasonStart ? V.seasons[0] : null);
    const phase = (t) => {
      const S = seasonAt(t);
      if (!S || !ok(S.seasonStart) || !ok(S.seasonEnd)) return { k: 'off', i: 0, g: 0, S: null };
      let from = S.seasonStart;
      for (let i = 0; i < 3; i++) {
        const s = S.stops[i];
        if (!ok(s.start) || !ok(s.end)) return { k: 'wait', i, g: i, S };
        if (t < s.start) {
          const span = s.start - from, p = span > 0 ? Math.min(1, Math.max(0, (t - from) / span)) : 1;
          return { k: 'sail', i, g: i + p, to: s.start, S };
        }
        if (t <= s.end) return { k: 'dock', i, g: i + 1, S };
        from = s.end;
      }
      return { k: 'party', i: 2, g: 3, to: S.seasonEnd + 1000, S };
    };

    /* ship and red trail at position g (gNow remembers it, so a new phase sails on from there) */
    let gNow = 0;
    const shownG = () => gNow;
    const place = (g, docked) => {
      g = Math.min(3, Math.max(0, g)); gNow = g;
      const i = Math.min(2, Math.floor(g)), p = g - i, L = lens[i], at = p * L;
      const a = segs[i].getPointAtLength(at), b0 = segs[i].getPointAtLength(Math.max(0, at - 3)), b1 = segs[i].getPointAtLength(Math.min(L, at + 3));
      const dx = b1.x - b0.x, dy = b1.y - b0.y, face = docked || dx >= 0 ? 1 : -1;
      const tilt = docked ? 0 : Math.max(-12, Math.min(12, Math.atan2(dy, Math.abs(dx) || 1) * 90 / Math.PI)) * face;
      ship.setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${face} 1)`);
      trails.forEach((tr, j) => {
        const f = j < i ? 1 : j === i ? p : 0;
        tr.style.strokeDasharray = `${f.toFixed(5)} 2`;
        tr.style.visibility = f > .002 ? 'visible' : 'hidden';
      });
    };

    /* camera: zoom in on the island while docked, pull back while sailing */
    const overlay = () => hudEl && getComputedStyle(hudEl).position === 'absolute';
    const camera = (ph) => {
      let s = 1, px = 500, py = 230, fx = .5, fy = .5;
      if (ph.k === 'dock' || ph.k === 'party') {
        [px, py] = V.focus[ph.i];
        const o = overlay();
        s = ph.k === 'party' ? 1.5 : o ? 1.75 : 2.05;
        fx = o ? .64 : .5;
        fy = ph.k === 'party' ? .72 : o ? .55 : .52;
      }
      const tx = Math.min(0, Math.max(1000 - 1000 * s, fx * 1000 - s * px));
      const ty = Math.min(0, Math.max(460 - 460 * s, fy * 460 - s * py));
      world.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${s})`;
    };

    /* pirates with FBLA ID cards: walk down the gangplank while docked, jump for joy at the party */
    const drawCrew = (now, ph) => {
      const w = V.walk[ph.i];
      crew.forEach((el, k) => {
        const [x0, y0] = w.from, [x1, y1] = w.to[k % w.to.length];
        let x = x1, y = y1, op = 1, hop = 0;
        if (ph.k === 'party') hop = still ? 0 : Math.abs(Math.sin(now / 260 + k * 1.9)) * 8;
        else if (!still) {
          const c = (now / 6500 + k / crew.length) % 1, m = Math.min(1, c / .6);
          const e = m < .5 ? 2 * m * m : 1 - Math.pow(-2 * m + 2, 2) / 2;
          x = x0 + (x1 - x0) * e; y = y0 + (y1 - y0) * e;
          hop = c < .6 ? Math.abs(Math.sin(c * 42)) * 2.6 : 0;
          op = c < .06 ? c / .06 : c > .93 ? (1 - c) / .07 : 1;
        }
        el.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - hop).toFixed(1)}) scale(${x1 >= x0 ? 1 : -1} 1)`);
        el.style.opacity = op.toFixed(2);
      });
    };

    /* fireworks that spell FBLA above the ship */
    const ctx = cv && cv.getContext ? cv.getContext('2d') : null;
    let W = 0, H = 0, parts = [], rockets = [], show0 = 0, lastCyc = -1, LO = null;
    const size = () => {
      if (!ctx) return;
      const r = box.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv.width = Math.max(1, Math.round(W * dpr)); cv.height = Math.max(1, Math.round(H * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (scene.k === 'party' && still) drawStatic();
    };
    const shipTop = () => { const r = ship.getBoundingClientRect(), m = box.getBoundingClientRect(); return { x: r.left + r.width / 2 - m.left, y: r.top - m.top + 6 }; };
    const layout = () => {
      const left = overlay() ? hudEl.getBoundingClientRect().right - box.getBoundingClientRect().left + 14 : 14;
      const h = Math.min(H * .34, W * .13), lw = h * .54, gap = h * .3, ww = 4 * lw + 3 * gap, sp = shipTop();
      let cx = Math.max(left + ww / 2, Math.min(W - 14 - ww / 2, sp.x));
      if (left + ww > W - 14) cx = W / 2;
      const cy = Math.max(h / 2 + 14, Math.min(sp.y - h * .95, H * .42));
      return { h, lw, gap, x0: cx - ww / 2, top: cy - h / 2, sp };
    };
    const COLORS = ['#ff4058', '#ffcc4d', '#fffbea', '#ff4058'], WORD = 'FBLA';
    const PLAN = [[0, 0], [420, 1], [840, 2], [1260, 3], [5400, -1], [6100, -1], [6800, -1], [7500, -1], [8300, -1]], CYCLE = 10000;
    const launch = (now, which) => {
      const Lo = LO || (LO = layout()); let tx, ty;
      if (which >= 0) { tx = Lo.x0 + which * (Lo.lw + Lo.gap) + Lo.lw / 2; ty = Lo.top + Lo.h / 2; }
      else { tx = Lo.x0 + Math.random() * (Lo.lw * 4 + Lo.gap * 3); ty = Lo.top + Math.random() * Lo.h; }
      rockets.push({ x0: Lo.sp.x, y0: Lo.sp.y, x1: tx, y1: ty, t0: now, dur: 850, which, L: Lo });
    };
    const burst = (now, r) => {
      const col = r.which >= 0 ? COLORS[r.which] : COLORS[Math.floor(Math.random() * 3)];
      parts.push({ flash: true, x: r.x1, y: r.y1, t0: now, c: col, s: r.L.h * .7 });
      if (r.which >= 0) {
        const sc = r.L.h / 6, ox = r.L.x0 + r.which * (r.L.lw + r.L.gap), sz = Math.max(1.7, r.L.h / 40);
        for (const [gx, gy] of glyph(WORD[r.which], .36)) parts.push({ kind: 'l', sx: r.x1, sy: r.y1, tx: ox + gx * sc, ty: r.L.top + gy * sc, t0: now, c: col, r: sz, tw: Math.random() * 6 });
      } else {
        const n = 34, sp = r.L.h * (.45 + Math.random() * .25);
        for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + Math.random() * .2; parts.push({ kind: 'r', sx: r.x1, sy: r.y1, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t0: now, c: col, r: Math.max(1.4, r.L.h / 60) }); }
      }
    };
    const dot = (x, y, r, c, a) => {
      ctx.globalAlpha = a * .28; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r * 2.8, 0, 7); ctx.fill();
      ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    };
    const fireworks = (now) => {
      if (!ctx) return;
      if (!show0) show0 = now + 2100; // let the camera finish zooming in first
      if (now < show0) return;
      const cyc = (now - show0) % CYCLE;
      if (cyc < lastCyc) LO = null; // new round: measure where the ship is again
      for (const [at, which] of PLAN) if ((lastCyc < at && cyc >= at) || (cyc < lastCyc && (at > lastCyc || at <= cyc))) launch(now, which);
      lastCyc = cyc;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      rockets = rockets.filter((r) => {
        const k = Math.min(1, (now - r.t0) / r.dur), e = 1 - Math.pow(1 - k, 3);
        const x = r.x0 + (r.x1 - r.x0) * e, y = r.y0 + (r.y1 - r.y0) * e;
        dot(x, y, 2.4, '#ffe7a3', 1);
        if (Math.random() < .7) parts.push({ kind: 's', sx: x, sy: y, t0: now, c: '#ffb347', r: 1.3 });
        if (k >= 1) { burst(now, r); return false; }
        return true;
      });
      parts = parts.filter((p) => {
        const a = now - p.t0;
        if (p.flash) { if (a > 380) return false; ctx.globalAlpha = .35 * (1 - a / 380); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (.4 + a / 600), 0, 7); ctx.fill(); return true; }
        if (p.kind === 's') { if (a > 450) return false; dot(p.sx, p.sy + a * .02, p.r, p.c, 1 - a / 450); return true; }
        if (p.kind === 'r') {
          if (a > 1700) return false;
          const k = 1 - Math.exp(-a / 380);
          dot(p.sx + p.vx * k, p.sy + p.vy * k + Math.pow(a / 1000, 2) * 30, p.r, p.c, Math.min(1, 1.6 - a / 1060));
          return true;
        }
        // letter particle: fly out to its place, hold and twinkle, then fall away
        if (a > 4800) return false;
        let x, y, al = 1;
        if (a < 650) { const k = 1 - Math.pow(1 - a / 650, 3); x = p.sx + (p.tx - p.sx) * k; y = p.sy + (p.ty - p.sy) * k; }
        else if (a < 3400) { x = p.tx; y = p.ty; al = .78 + .22 * Math.sin(a / 140 + p.tw); }
        else { const f = (a - 3400) / 1400; x = p.tx; y = p.ty + f * f * 40; al = 1 - f; }
        dot(x, y, p.r, p.c, Math.max(0, al));
        return true;
      });
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    };
    const drawStatic = () => {
      if (!ctx) return;
      ctx.clearRect(0, 0, W, H);
      const Lo = layout(), sc = Lo.h / 6, sz = Math.max(1.7, Lo.h / 40);
      [...WORD].forEach((ch, i) => { for (const [gx, gy] of glyph(ch, .36)) dot(Lo.x0 + i * (Lo.lw + Lo.gap) + gx * sc, Lo.top + gy * sc, sz, COLORS[i], 1); });
      ctx.globalAlpha = 1;
    };
    const clearFx = () => { if (ctx) ctx.clearRect(0, 0, W, H); parts = []; rockets = []; show0 = 0; lastCyc = -1; LO = null; };

    /* the countdown panel */
    const setText = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
    const describe = (ph, t) => {
      const s = ph.S ? ph.S.stops[ph.i] : null;
      if (ph.k === 'sail') return ['Next stop', s.title, `${s.line} · ${s.when}`, `Next stop: ${s.title}, ${s.when}.`];
      if (ph.k === 'wait') return ['Next stop', s.title, `${s.line}: date coming soon`, `Next stop: ${s.title}. Date coming soon.`];
      if (ph.k === 'dock') {
        const day = Math.min(s.days, Math.max(1, Math.floor((t - s.day0) / 864e5) + 1));
        return [`Docked at ${s.title}`, 'Happening now', `${s.days > 1 ? `Day ${day} of ${s.days} · ` : 'Today · '}${s.line}`, `${s.title} is happening now.`];
      }
      if (ph.k === 'party') return ['Season complete', 'Celebrate, Pirates!', 'The next voyage sets sail August 1 in', 'Season complete. The next voyage sets sail August 1.'];
      return ['Between seasons', 'New route coming soon', 'Next season’s conference dates go up in August.', 'Next season’s route is coming soon.'];
    };

    let scene = { k: '' }, arrived = false, visible = false, raf = 0, lastKey = '', anim = null;
    const running = () => !still && visible && !d.hidden && arrived && (scene.k === 'dock' || scene.k === 'party');
    const frame = (now) => {
      raf = 0;
      if (anim) {
        const k = Math.min(1, (now - anim.t0) / anim.dur), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        place(anim.from + (anim.to - anim.from) * e, false);
        if (k >= 1) { anim = null; arrive(); }
        raf = requestAnimationFrame(frame); return;
      }
      if (!running()) return;
      drawCrew(now, scene);
      if (scene.k === 'party') fireworks(now);
      raf = requestAnimationFrame(frame);
    };
    const kick = () => { if (!raf && (anim || running())) raf = requestAnimationFrame(frame); };

    /* settle the scene once the ship has reached its spot */
    const arrive = () => {
      arrived = true;
      const ph = scene;
      place(ph.g, ph.k !== 'sail');
      root.dataset.phase = ph.k;
      camera(ph);
      clearFx();
      if (ph.k === 'dock' || ph.k === 'party') drawCrew(performance.now(), ph);
      if (ph.k === 'party' && still) drawStatic();
      kick();
    };

    /* tap an island (or use the buttons in the panel) to pin that stop: the panel shows its date,
       its own countdown and calendar links; "Live" goes back to following the ship */
    let pin = null, hudKey = '', pinTo = 0;
    const picks = $$('.vy-pick__b'), calRow = $('[data-hud=cal]');
    const pinState = (s, t) => (s.start == null ? 'none' : t < s.start ? 'soon' : t <= s.end ? 'now' : 'past');
    const describePin = (S, i, t) => {
      const s = S.stops[i], st = pinState(s, t), k = `${s.title} · ${S.year}`;
      if (st === 'none') return { st, to: 0, text: [k, 'Date coming soon', s.line, `${s.title}: date coming soon.`] };
      if (st === 'soon') return { st, to: s.start, text: [k, s.when, s.line, `${s.title}: ${s.whenLong}, ${s.line}.`] };
      if (st === 'now') {
        const day = Math.min(s.days, Math.max(1, Math.floor((t - s.day0) / 864e5) + 1));
        return { st, to: 0, text: [k, 'Happening now', `${s.days > 1 ? `Day ${day} of ${s.days} · ` : 'Today · '}${s.line}`, `${s.title} is happening now.`] };
      }
      return { st, to: 0, text: [k, 'Done for this season', `${s.line} · ${s.whenLong}`, `${s.title} was ${s.whenLong}.`] };
    };
    const setPin = (i) => {
      pin = i == null || i === '' || Number(i) === pin ? null : Number(i);
      if (pin == null) delete root.dataset.pin; else root.dataset.pin = String(pin);
      picks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pick === (pin == null ? '' : String(pin)))));
      hudKey = ''; tick();
    };
    root.addEventListener('click', (e) => {
      const hit = e.target.closest('.vy-hit'), b = e.target.closest('.vy-pick__b');
      if (hit) setPin(hit.dataset.pin);
      else if (b) { const v = b.dataset.pick; if (v === '' ? pin != null : Number(v) !== pin) setPin(v === '' ? null : v); }
    });
    root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pin != null) setPin(null); });

    let entered = false;
    const tick = () => {
      const t = clock(), ph = phase(t), key = ph.k + ph.i + (ph.S ? ph.S.year : '');
      if (key !== lastKey) {
        lastKey = key; scene = ph; hudKey = '';
        places.forEach((el) => setText(el, ph.S ? ph.S.stops[Number(el.dataset.i)]?.place || el.textContent : 'Coming soon'));
        if (entered && !anim) {
          if (still) arrive();
          else { arrived = false; root.dataset.phase = 'sail'; camera({ k: 'sail' }); clearFx(); anim = { from: Math.min(ph.g, shownG()), to: ph.g, t0: performance.now(), dur: 1800 }; kick(); }
        }
      } else scene = ph;
      const P = pin != null && ph.S ? describePin(ph.S, pin, t) : null;
      const hk = key + '|' + (P ? pin + P.st : '');
      if (hk !== hudKey) {
        hudKey = hk;
        const [k1, k2, k3, sr] = P ? P.text : describe(ph, t);
        setText(hud.kicker, k1); setText(hud.title, k2); setText(hud.sub, k3); setText(hud.sr, sr);
        pinTo = P ? P.to : 0;
        root.toggleAttribute('data-clock', !!(P ? P.to : ph.to));
        const cal = P && P.st !== 'past' ? ph.S.stops[pin].cal : null;
        if (calRow) {
          calRow.hidden = !cal;
          if (cal) { calRow.querySelector('[data-cal=google]').href = cal.google; calRow.querySelector('[data-cal=ics]').href = cal.ics; }
        }
      }
      if (P) { if (P.st === 'now') setText(hud.sub, P.text[2]); }
      else if (ph.k === 'dock') setText(hud.sub, describe(ph, t)[2]);
      if (ph.k === 'sail' && arrived) place(ph.g, false);
      const to = P ? pinTo : ph.to;
      if (to) {
        let ms = Math.max(0, to - t);
        const dd = Math.floor(ms / 864e5); ms -= dd * 864e5;
        const hh = Math.floor(ms / 36e5); ms -= hh * 36e5;
        const mm = Math.floor(ms / 6e4); ms -= mm * 6e4;
        setText(hud.d, String(dd)); setText(hud.h, pad(hh)); setText(hud.m, pad(mm)); setText(hud.s, pad(Math.floor(ms / 1000)));
      }
    };

    const loop = () => { tick(); setTimeout(loop, 1000 - (clock() % 1000) + 8); };
    loop();

    const enter = () => {
      if (entered) return; entered = true;
      if (still) { arrive(); return; }
      anim = { from: 0, to: scene.g, t0: performance.now(), dur: Math.min(3200, 900 + 750 * scene.g) };
      kick();
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => {
        for (const e of es) { visible = e.isIntersecting; if (visible) enter(); kick(); }
      }, { threshold: .25 }).observe(root);
    } else { visible = true; enter(); }
    d.addEventListener('visibilitychange', () => { if (!d.hidden) { tick(); kick(); } });
    const resized = () => { LO = null; size(); if (arrived) camera(scene); };
    if ('ResizeObserver' in window) new ResizeObserver(resized).observe(box);
    else addEventListener('resize', resized);
    size();
  });
})();
